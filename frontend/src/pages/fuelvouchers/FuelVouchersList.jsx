//FuelVouchersList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import Pagination from "../../components/Pagination";
import { useFuelVouchers } from "../../context/FuelVouchersContext";
import FuelVoucherModal from "./FuelVoucherModal";
import { exportDevisListPdf } from "../../print/exportDevisListPdf";
import FuelVouchersWidgets from "./FuelVouchersWidgets";
import FinishModal from "./FinishModal";
import { Route_FuelVoucherProjectExpense } from "../../router";
import { Link } from "react-router-dom";

export default function FuelVouchersList() {
  const {
    fuelVouchers,
    deleteFuelVoucher,
    fetchFuelVouchers,
    updateFuelVoucherStatus,
    loading,
    pagination,
  } = useFuelVouchers();

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ success: null, error: null });
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const path = Route_FuelVoucherProjectExpense;

  /* --------------------------------------------
   *   🔍 SEARCH with Debounce
   -------------------------------------------- */
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        fetchFuelVouchers({
          page: 1,
          search: term,
          perPage: pagination.per_page || 10,
        });
      }, 500),
    [fetchFuelVouchers, pagination.per_page]
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  // load first page
  useEffect(() => {
    fetchFuelVouchers({
      page: 1,
      search: "",
      perPage: pagination.per_page || 10,
    });
  }, []);

  /* is finished */
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [selectedForFinish, setSelectedForFinish] = useState(null);
  const [finishDate, setFinishDate] = useState("");

  const openFinishModal = (voucher) => {
    setSelectedForFinish(voucher);
    setFinishDate(voucher?.end_date ? voucher.end_date.substring(0, 10) : "");
    setShowFinishModal(true);
  };

  const closeFinishModal = () => {
    setShowFinishModal(false);
    setSelectedForFinish(null);
    setFinishDate("");
  };

  const confirmFinish = async (id, date) => {
    if (!date) {
      Swal.fire("Attention", "Veuillez saisir la date de fin.", "warning");
      return;
    }

    const { message, errors } = await updateFuelVoucherStatus(id, {
      is_finished: true,
      end_date: date,
    });

    if (errors) {
      const errMsg =
        (errors && JSON.stringify(errors)) ||
        "Impossible de terminer le bon.";
      Swal.fire("❌ Erreur", errMsg, "error");
    } else {
      setMessage({ success: message, error: null });
      await fetchFuelVouchers({
        page: pagination.current_page,
        search,
        perPage: pagination.per_page,
      });
      closeFinishModal();
    }
  };

  /* --------------------------------------------
   *   🧾 Pagination Backend
   -------------------------------------------- */
  const handlePageChange = (page) => {
    fetchFuelVouchers({
      page,
      search,
      perPage: pagination.per_page,
    });
  };

  const handlePerPageChange = (size) => {
    fetchFuelVouchers({
      page: 1,
      search,
      perPage: size === "all" ? "all" : Number(size),
    });
  };

  /* --------------------------------------------
   *   (TOTALS)  💰
   *   - total_amount : مجموع قيمة البونات
   *   - allocated_amount : مجموع ما تم توزيعه على المشاريع
   *   - remaining = total_amount - allocated_amount
   -------------------------------------------- */
  const totals = useMemo(() => {
     const totalAmount = fuelVouchers.reduce(
      (sum, v) => sum + parseFloat(v.total_amount || 0),
      0
    );

    const finishedCount = fuelVouchers.filter((v) => v.is_finished).length;
    const inProgressCount = fuelVouchers.filter((v) => !v.is_finished).length;

    const today = new Date().toISOString().slice(0, 10);
    const todayCount = fuelVouchers.filter(
      (v) => v.voucher_date && v.voucher_date.slice(0, 10) === today
    ).length;

    return {
      totalAmount,
      finishedCount,
      inProgressCount,
      todayCount,
      totalCount: fuelVouchers.length,
    };
  }, [fuelVouchers]);

  /* --------------------------------------------
   *   🧹 Modal Controls (Add / Edit)
   -------------------------------------------- */
  const closeModal = () => {
    setEditingItem(null);
    setIsEditing(false);
    setShowModal(false);
  };

  const handleEditClick = (voucher) => {
    setEditingItem(voucher);
    setIsEditing(true);
    setShowModal(true);
  };

  /* --------------------------------------------
   *   ❌ DELETE FuelVoucher
   -------------------------------------------- */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer ce Bon de carburant ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteFuelVoucher(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchFuelVouchers({
            page: pagination.current_page,
            search,
            perPage: pagination.per_page,
          });
        }
      }
    },
    [deleteFuelVoucher, fetchFuelVouchers, pagination.current_page, pagination.per_page, search]
  );

  /* --------------------------------------------
   *   📤 PDF EXPORT (تبقى على راحتك)
   -------------------------------------------- */
  const [pdfOrientation, setPdfOrientation] = useState("portrait");

  const handleDownloadPdf = useCallback(() => {
    const columns = [
      "ID",
      "Date",
      "Véhicule",
      "Litres",
      "Montant",
      "Utilisé",
      "Restant",
    ];

    const rows = fuelVouchers.map((v) => {
      const total = parseFloat(v.total_amount || 0);
      const allocated = parseFloat(v.allocated_amount || 0);
      const remaining = total - allocated;

      return [
        v.id,
        v.voucher_date
          ? new Date(v.voucher_date).toLocaleDateString()
          : "",
        v.vehicle?.name || "",
        v.quantity_liters,
        total.toFixed(2),
        allocated.toFixed(2),
        remaining.toFixed(2),
      ];
    });

    // استعمل نفس دالتك القديمة لو بغيتي
     exportDevisListPdf("Liste des Bons de carburant", columns, rows, {
       orientation: pdfOrientation,
       totals: {
         totalAmount: totals.totalAmount,
         totalAllocated: totals.totalAllocated,
         totalRemaining: totals.totalRemaining,
       },
     });
  }, [fuelVouchers, pdfOrientation, totals]);

  /** -------------------- 📄 Status (اختياري) -------------------- */
  const handleStatusChange = async (voucherId, newStatus, endDate = null) => {
    if (!updateFuelVoucherStatus) return;

    try {
      const { message, errors } = await updateFuelVoucherStatus(
        voucherId,
        {
          is_finished: newStatus,
          end_date: endDate,
        }
      );
      if (errors) throw new Error(errors);
      setMessage({ success: message, error: null });
      await fetchFuelVouchers({
        page: pagination.current_page,
        search,
        perPage: pagination.per_page,
      });
    } catch (error) {
      setMessage({ success: null, error: error.message });
    }
  };

  /* --------------------------------------------
   *   🖼️ RENDER
   -------------------------------------------- */
  return (
    <>
        {/* 🔹 afficher les widgets seulement si des Bon de carburant existent*/}
                                            {fuelVouchers.length > 0 && <FuelVouchersWidgets totals={totals} loading={loading} />}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">⛽ Liste des Bons de carburant</h4>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher un Bon de carburant..."
                style={{ minWidth: "240px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>

            {/* Add Button */}
            <button
              onClick={() => {
                setEditingItem(null);
                setIsEditing(false);
                setShowModal(true);
              }}
              className="btn btn-primary"
            >
              <i className="ik ik-plus me-1"></i> Ajouter
            </button>

            {/* 🔹 impression */}
            <select
              className="form-select form-select-sm"
              value={pdfOrientation}
              onChange={(e) => setPdfOrientation(e.target.value)}
              style={{ width: "130px" }}
            >
              <option value="portrait">📄 Portrait</option>
              <option value="landscape">🖼️ Paysage</option>
            </select>
            <button
              onClick={handleDownloadPdf}
              className="btn btn-outline-primary"
            >
              <i className="ik ik-printer"></i> Imprimer
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="card-body p-0">
          {/* ✅ Messages */}
          {message.error && (
            <div className="alert alert-warning alert-dismissible fade show">
              {message.error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessage({ ...message, error: null })}
              ></button>
            </div>
          )}
          {message.success && (
            <div className="alert alert-success">{message.success}</div>
          )}

          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Numéro</th>
                  <th>Date</th>
                  <th>Technicien</th>
                  <th>Véhicule</th>
                  <th>Type</th>
                  <th>Nom station</th>
                  <th>Montant</th>
                  <th>État</th>
                  <th>Date d'expiration</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="10" className="text-center py-4">
                      <div className="spinner-border text-primary"></div>
                    </td>
                  </tr>
                ) : fuelVouchers.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucun Bon de carburant trouvé.
                    </td>
                  </tr>
                ) : (
                  fuelVouchers.map((v) => {
                    return (
                      <tr key={v.id}>
                        <td>{v.id}</td>
                        <td>{v.voucher_number}</td>
                        <td>
                          {v.voucher_date
                            ? new Date(v.voucher_date).toLocaleDateString()
                            : ""}
                        </td>
                        <td>{v.technician?.name || "-"}</td>
                        <td>{v.vehicle?.name || "-"}</td>
                        <td>{v.fuel_type || "-"}</td>
                        <td>{v.station_name || "-"}</td>
                        <td>{v.total_amount}</td>
                        <td>
                          {v.is_finished ? (
                            <span className="badge bg-success">Terminé</span>
                          ) : (
                            <span className="badge bg-warning text-dark">
                              En cours
                            </span>
                          )}
                        </td>
                        <td>
                            {v.end_date ? (
                            v.end_date
                            ? new Date(v.end_date).toLocaleDateString()
                            : ""
                          ) : (
                            <span className="badge bg-warning text-dark">
                              -
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="btn-group">
                            <Link
                                    className="btn btn-sm btn-outline-info"
                                    title="Dépenses"
                                    to={path.replace(":fuelvoucherId", v.id)}
                                >
                                    <i className="ik ik-list"></i>
                            </Link>
                            <button
                                className={`btn btn-sm ${
                                    v.is_finished ? "btn-outline-secondary" : "btn-outline-success"
                                }`}
                                title={v.is_finished ? "Réouvrir le Bon" : "Terminer le Bon"}
                                onClick={() => {
                                    if (v.is_finished) {
                                    // إعادة فتح البون بدون مودال
                                    handleStatusChange(v.id, false, null);
                                    } else {
                                    // فتح مودال الإنهاء
                                    openFinishModal(v);
                                    }
                                }}
                                >
                                {v.is_finished ? (
                                    <i className="ik ik-rotate-ccw"></i>
                                ) : (
                                    <i className="ik ik-check"></i>
                                )}
                            </button>

                            <button
                              className="btn btn-sm btn-outline-primary"
                              title="Modifier"
                              onClick={() => handleEditClick(v)}
                            >
                              <i className="ik ik-edit"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Supprimer"
                              onClick={() => handleTrashClick(v.id)}
                            >
                              <i className="ik ik-trash-2"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {/* FOOTER */}
              <tfoot>
                <tr className="fw-bold bg-light">
                  <td colSpan="7" className="text-end">
                    Totaux:
                  </td>
                  <td>{totals.totalAmount.toFixed(2)} DH</td>
                  <td colSpan="3"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Pagination Backend */}
          <div className="d-flex justify-content-between align-items-center p-3 border-top">
            <div>
              <label>Afficher</label>
              <select
                className="form-select form-select-sm w-auto d-inline ms-2"
                value={pagination.per_page}
                onChange={(e) => handlePerPageChange(e.target.value)}
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
                <option value="all">All</option>
              </select>
            </div>

            <Pagination
              currentPage={pagination.current_page}
              totalPages={pagination.last_page}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>

      {/* Add/Edit Modal
        هنا خاصك تبدّل AdvanceModal إلى FuelVoucherModal (أو اسم جديد) */}
      {/**/}
      {showModal && (
        <FuelVoucherModal
          show={showModal}
          onClose={closeModal}
          isEditing={isEditing}
          selectedVoucher={editingItem}
          onAdded={(msg) => {
            fetchFuelVouchers({
              page: pagination.current_page,
              search,
              perPage: pagination.per_page,
            });
            setMessage({ success: msg, error: null });
            setEditingItem(null);
            setIsEditing(false);
          }}
        />
      )}
      {/* ✅ Modal Terminer Bon (is_finished + end_date) */}
      {showFinishModal && selectedForFinish && (
            <FinishModal
                show={showFinishModal}
                voucher={selectedForFinish}
                date={finishDate}
                onChangeDate={setFinishDate}
                onClose={closeFinishModal}
                onConfirm={confirmFinish}
            />
      )}
    </>
  );
}
