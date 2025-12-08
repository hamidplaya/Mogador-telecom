//AdvancesList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import { useAdvances } from "../../context/AdvancesContext";
import Pagination from "../../components/Pagination";
import AdvanceModal from "./AdvanceModal";
import { Link } from "react-router-dom";
import { Route_AdvanceExpenses } from "../../router";
import AdvancesWidgets from "./AdvancesWidgets";
import { exportDevisListPdf } from "../../print/exportDevisListPdf";

export default function AdvancesList() {
  const {
    advances,
    deleteAdvance,
    fetchAdvances,
    updateAdvanceStatus,
    loading,
    pagination,
  } = useAdvances();

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ success: null, error: null });
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const path = Route_AdvanceExpenses;

  /* --------------------------------------------
   *   🔍 SEARCH with Debounce
   -------------------------------------------- */
  const debouncedSearch = useMemo(
    () =>
        debounce((term) => {
        fetchAdvances({
            page: 1,
            search: term,
            perPage: pagination.per_page, // يستعمل القيمة الحالية فقط
        });
        }, 500),
    [fetchAdvances] // ← فقط هذا
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  // load first page
  useEffect(() => {
    fetchAdvances({
      page: 1,
      search: "",
      perPage: pagination.per_page || 10,
    });
  }, []);

  /* --------------------------------------------
   *   🧾 Pagination Backend
   -------------------------------------------- */
  const handlePageChange = (page) => {
    fetchAdvances({
      page,
      search,
      perPage: pagination.per_page,
    });
  };

  const handlePerPageChange = (size) => {
    fetchAdvances({
      page: 1,
      search,
      perPage: size === "all" ? "all" : Number(size),
    });
  };

  /* --------------------------------------------
   *   (TOTAL)
   -------------------------------------------- */
    const totals = useMemo(() => {
    // total Amount Given
    const AmountGiven = advances.reduce(
        (sum, p) => sum + parseFloat(p.amount_given || 0),
        0
    );
    // total remaining
    const Remaining = advances.reduce(
        (sum, p) => sum + parseFloat(p.remaining || 0),
        0
    );

    return {
        AmountGiven,
        Remaining,
    };
    }, [advances]);

  /* --------------------------------------------
   *   🧹 Modal Controls
   -------------------------------------------- */
  const closeModal = () => {
    setEditingItem(null);
    setIsEditing(false);
    setShowModal(false);
  };

  const handleEditClick = (advance) => {
    setEditingItem(advance);
    setIsEditing(true);
    setShowModal(true);
  };

  /* --------------------------------------------
   *   ❌ DELETE Advance
   -------------------------------------------- */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer cette avance ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteAdvance(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchAdvances({ page: pagination.current_page });
        }
      }
    },
    [deleteAdvance, fetchAdvances, pagination.current_page]
  );

  /* --------------------------------------------
   *   📤 PDF EXPORT
   -------------------------------------------- */
      const [pdfOrientation, setPdfOrientation] = useState("portrait");

      const handleDownloadPdf = useCallback(() => {
        const columns = ["ID", "Technicien", "Montant", "Restant", "Créé par"];
        const rows = advances.map((a) => [
        a.id,
        a.technician?.name || "—",
        a.amount_given ? `${a.amount_given} DH` : "—",
        a.remaining ? `${a.remaining} DH` : "—",
        a.creator?.name || "—",
        ]);

        exportDevisListPdf("Liste des Avances", columns, rows, {
                orientation: pdfOrientation, // ✅ direction choisie
                totals: {                     // ✅ regroupé proprement
                    AmountGiven: totals.AmountGiven,
                    Remaining: totals.Remaining,
                },
        });
      }, [advances, pdfOrientation, totals]);

    /** -------------------- 📄 Status -------------------- */
  const handleStatusChange = async (advanceId, newStatus) => {
    try {
      const { message, errors } = await updateAdvanceStatus(advanceId, newStatus);
      if (errors) throw new Error(errors);
      setMessage({ success: message, error: null });
      await fetchAdvances({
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
        {/* 🔹 afficher les widgets seulement si des avances existent */}
                                    {advances.length > 0 && <AdvancesWidgets totals={totals} loading={loading} />}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">💰 Liste des Avances</h4>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher une avance..."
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
              onClick={() => setShowModal(true)}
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
            <button onClick={handleDownloadPdf} className="btn btn-outline-primary">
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
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Etat</th>
                  <th>Technicien</th>
                  <th>Montant</th>
                  <th>Restant</th>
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
                ) : advances.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucune avance trouvée.
                    </td>
                  </tr>
                ) : (
                  advances.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{new Date(a.date).toLocaleDateString()}</td>
                      <td>
                        <select
                          className={`form-select form-select-sm text-white fw-semibold rounded-pill px-2 py-1 border-0 ${
                            a.status === "open"
                                ? "bg-secondary"
                                : a.status === "closed"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          value={a.status}
                          onChange={(e) => handleStatusChange(a.id, e.target.value)}
                        >
                          <option value="open">Open</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td>
                            {a.remaining == 0 ? (
                                <span className="badge bg-success">Clôturée</span>
                            ) : a.remaining > 0 ? (
                                <span className="badge bg-warning text-dark">En cours</span>
                            ) : (
                                <span className="badge bg-danger">Dépassement</span>
                            )}
                      </td>
                      <td>{a.technician?.name || "—"}</td>
                      <td>{a.amount_given} DH</td>
                      <td>{a.remaining} DH</td>

                      <td>
                        <div className="btn-group">
                          <Link
                                className="btn btn-sm btn-outline-info"
                                title="Dépenses"
                                to={path.replace(":advanceId", a.id)}
                            >
                                <i className="ik ik-list"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="Modifier"
                            onClick={() => handleEditClick(a)}
                          >
                            <i className="ik ik-edit"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Supprimer"
                            onClick={() => handleTrashClick(a.id)}
                          >
                            <i className="ik ik-trash-2"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {/* FOOTER */}
              <tfoot>
                <tr className="fw-bold bg-light">
                  <td colSpan="3" className="text-end">
                    Total Montant:
                  </td>
                  <td>{totals.AmountGiven} DH</td>
                  <td>{totals.Remaining} DH</td>
                  <td colSpan="2"></td>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <AdvanceModal
          show={showModal}
          onClose={closeModal}
          isEditing={isEditing}
          selectedAdvance={editingItem}
          onAdded={(msg) => {
            fetchAdvances({
              page: pagination.current_page,
              search,
              perPage: pagination.per_page,
            });
            setMessage({ type: "success", text: msg });
            setEditingItem(null);
            setIsEditing(false);
          }}
        />
      )}
    </>
  );
}
