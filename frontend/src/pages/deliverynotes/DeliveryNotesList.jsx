//DeliveryNotesList.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Route_Clientdashboard,
  Route_DeliveryNoteItems,
  Route_Invoicedashboard,
  Route_PurchaseOrderItems,
} from "../../router";
import { useDeliveryNotes } from "../../context/DeliveryNotesContext.jsx";
import { exportTablePdf } from "../../api/pdfExporter.js";
import DeliveryNoteAddModal from "./DeliveryNoteAddModal.jsx";

export default function DeliveryNotesList() {
  const {
    deliveryNotes,
    deleteDeliveryNote,
    fetchDeliveryNotes,
    pagination,
    loading,
    updateDeliveryNoteStatus,
  } = useDeliveryNotes();

  /** -------------------- 🧭 -------------------- */
  const [perPage, setPerPage] = useState(10);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deliveryNoteToDelete, setDeliveryNoteToDelete] = useState(null);
  const [messages, setMessages] = useState({ success: null, error: null });

  const [showDevisModal, setShowDevisModal] = useState(false);
  const [selectedDeliveryNote, setSelectedDeliveryNote] = useState(null);
  const [search, setSearch] = useState("");

  const [showDeliveryNoteModal, setshowDeliveryNoteModal] = useState(false);

  const path = Route_DeliveryNoteItems;
  const pathClient = Route_Clientdashboard;
  const pathInvoice = Route_Invoicedashboard;

  const [showAttachModal, setShowAttachModal] = useState(false);
  const [poToAttach, setPoToAttach] = useState(null);

    // all | 1 (expirés) | 0 (non expirés)
  /** -------------------- 🔎 Search Debounce -------------------- */
  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
        fetchDeliveryNotes({
            page: 1,
            search,
            signal: controller.signal,
        });
    }, 400);

    return () => {
        clearTimeout(delayDebounce);
        controller.abort();
    };
    }, [search]);

   /** -------------------- 🧮 Totals -------------------- */
    const totals = useMemo(() => {
    // total HorTax
    const totalHT = deliveryNotes.reduce(
        (sum, p) => sum + parseFloat(p.total_ht || 0),
        0
    );
    // total ttc
    const totalTTC = deliveryNotes.reduce(
        (sum, p) => sum + parseFloat(p.total_ttc || 0),
        0
    );
    // total tva
    const totalTVA = totalTTC - totalHT;

    const totalsByClient = Object.values(
        deliveryNotes.reduce((acc, p) => {
            const clientName = p.project?.client?.name || "Inconnu";
            const totalHT = parseFloat(p.total_ht || 0);
            const totalTTC = parseFloat(p.total_ttc || 0);
            const totalTVA = totalTTC - totalHT;

            if (!acc[clientName]) {
            acc[clientName] = {
                name: clientName,
                total: 0,
                totalHT: 0,
                totalTVA: 0,
                totalTTC: 0,
                count: 0,
            };
            }

            acc[clientName].total += totalTTC;
            acc[clientName].totalHT += totalHT;
            acc[clientName].totalTVA += totalTVA;
            acc[clientName].totalTTC += totalTTC;
            acc[clientName].count += 1;

            return acc;
        }, {})
    ).sort((a, b) => b.totalTTC - a.totalTTC);

    // 🧮 Group by Status
    const totalsByStatus = Object.values(
        deliveryNotes.reduce((acc, p) => {
        const status = p.status || "Inconnu";
        if (!acc[status]) {
            acc[status] = { name: status, total: 0, count: 0 };
        }
        acc[status].total += parseFloat(p.total_ttc || 0);
        acc[status].count += 1;
        return acc;
        }, {})
    ).sort((a, b) => b.count - a.count);

   // 🧮 Group by Projet
    const totalsByProjet = Object.values(
        deliveryNotes.reduce((acc, p) => {
            const projectName = p.project?.name || "Sans projet";
            if (!acc[projectName]) {
            acc[projectName] = { name: projectName, total: 0, count: 0 };
            }
            acc[projectName].total += parseFloat(p.total_ttc || 0);
            acc[projectName].count += 1;
            return acc;
        }, {})
    ).sort((a, b) => b.total - a.total);


    return {
        totalHT,
        totalTTC,
        totalTVA,
        totalsByClient,
        totalsByStatus,
        totalsByProjet,
    };
    }, [deliveryNotes]);

  /** -------------------- close deliveryNotes AddModal -------------------- */

  const closeDeliveryNoteAddModal = useCallback(() => {
    setEditingDeliveryNote(null);
    setIsEditing(false);
    setshowDeliveryNoteModal(false);
  }, []);
  /** ---------------- Edit DeliveryNotes ---------------- */
    const [editingDeliveryNote, setEditingDeliveryNote] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((deliverynote) => {
        setEditingDeliveryNote(deliverynote);
        setIsEditing(true);
        setshowDeliveryNoteModal(true);
    }, []);
  /** -------------------- 📄 Status -------------------- */
  const handleStatusChange = async (deliveryNotesId, newStatus) => {
    try {
      const { message, errors } = await updateDeliveryNoteStatus(deliveryNotesId, newStatus);
      if (errors) throw new Error(errors);
      setMessages({ success: message, error: null });
      await fetchDeliveryNotes(pagination.current_page, perPage);
    } catch (error) {
      setMessages({ success: null, error: error.message });
    }
  };
  /** -------------------- 🧾 Pagination -------------------- */
  const handlePageChange = useCallback(
        (newPage) => {
            if (newPage >= 1 && newPage <= pagination.last_page) {
            fetchDeliveryNotes({
                page: newPage,
                search,
            });
            }
        },
        [pagination.last_page, search]
  );

  /** -------------------- 🗑️ Delete -------------------- */
  const handleTrashClick = (id) => {
    setDeliveryNoteToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      const { message, errors } = await deleteDeliveryNote(deliveryNoteToDelete);
      if (errors) throw new Error(errors);
      setMessages({ success: message, error: null });
      setShowDeleteModal(false);
      await fetchDeliveryNotes(pagination.current_page, perPage);
    } catch (error) {
      setMessages({
        success: null,
        error:
          error.response?.data?.message || "Erreur lors de la suppression.",
      });
      setShowDeleteModal(false);
    }
  };

  /** -------------------- 🧾 Invoice -------------------- */
  const handleInvoiceClick = (e, deliverynotes) => {
    e.preventDefault();
     // ✅ تحقق من أن مبلغ الـ deliveryNotes أكبر من 0 قبل السماح بإنشاء الفاتورة
    if (!deliverynotes.total_ttc || parseFloat(deliverynotes.total_ttc) <= 0) {
        setMessages({
            success: null,
            error: `Le Bon de livraison ne contient aucun item.`,
        });
        return;
    }
    setSelectedDeliveryNote(deliverynotes);
    setShowDevisModal(true);
  };

  const closeDevisModal = () => {
    setSelectedDeliveryNote(null);
    setShowDevisModal(false);
  };



  /** -------------------- 🧹 Auto-hide messages -------------------- */
  useEffect(() => {
    if (messages.success || messages.error) {
      const timer = setTimeout(
        () => setMessages({ success: null, error: null }),
        4000
      );
      return () => clearTimeout(timer);
    }
  }, [messages]);


    /** -------------------- 📄 Export PDF -------------------- */
    const [pdfOrientation, setPdfOrientation] = useState("portrait");

    const handleDownloadPdf = useCallback(() => {
      const columns = [
              "#",
              "Numéro",
              "Date",
              "Client",
              "Projet",
              "Montant HT",
              "Tva",
              "Montant Tva",
              "Montant TTc",
              "Statut"
          ];

      const rows = deliveryNotes.map((dev, i) => [
          i + 1,
          dev.number,
          dev.date,
          dev.project?.client?.name || "-",
          dev.project?.name || "-",
          parseFloat(dev.total_ht || 0).toFixed(2),
          parseFloat(dev.tva_rate || 0).toFixed(2),

          (
          parseFloat(dev.total_ttc || 0) -
          parseFloat(dev.total_ht || 0)
          ).toFixed(2),
          parseFloat(dev.total_ttc || 0).toFixed(2),
          dev.status,
          ]);

      exportTablePdf("Liste des Bons de livraison", columns, rows, {
              orientation: pdfOrientation, // ✅ direction choisie
              totals: {                     // ✅ regroupé proprement
              totalHT: totals.totalHT,
              totalTVA: totals.totalTVA,
              totalTTC: totals.totalTTC,
              },
      });
    }, [deliveryNotes, pdfOrientation, totals]);

  /** -------------------- 🖼️ Render -------------------- */
  return (
    <>
        {/* 🔹 afficher les widgets seulement si des factures existent
                            {deliveryNotes.length > 0 && <DeliveryNotesWidgets totals={totals} loading={loading} />}*/}
      <div className="card mt-3 shadow-sm">
        {/* 🔹 header */}
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h4 className="mb-0 fw-bold" >
                <i className="ik ik-briefcase me-1"></i> Liste des Bons de livraison
            </h4>
           <div className="d-flex justify-content-end mb-2">
                <button
                    className="btn btn-success"
                    onClick={() => setshowDeliveryNoteModal(true)}
                >
                    <i className="ik ik-briefcase me-1"></i>Ajouter Bon de livraison
                </button>
            </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {pagination.total > 0 && (
                <>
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
            </>
            )}
            {/* 🔹 Rechercher */}
                    <input
                        type="text"
                        className="form-control"
                        style={{ width: "220px" }}
                        placeholder="🔍 Rechercher..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
          </div>
        </div>

        <div className="card-body">
          {/* ✅ Messages */}
          {messages.error && (
            <div className="alert alert-warning alert-dismissible fade show">
              {messages.error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessages({ ...messages, error: null })}
              ></button>
            </div>
          )}
          {messages.success && (
            <div className="alert alert-success">{messages.success}</div>
          )}

          {/* ✅ Table */}
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle shadow-sm border rounded-3">
              <thead className="bg-gradient text-white" style={{ backgroundColor: "#00695c" }}>
                <tr>
                  <th>#</th><th>Numéro</th><th>Date</th><th>Nom de projet</th><th>Client</th>
                  <th>Montant HT</th><th>Tva</th><th>Montant Tva</th><th>Montant TTC</th><th>Status</th>
                  <th>Facture</th>
                  <th>Bon Commande</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="12" className="text-center">
                      <div className="spinner-border text-primary" role="status">
                        <span className="sr-only">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  deliveryNotes.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>
                        <Link className="fw-bold text-primary"
                            to={path.replace(":DeliveryNoteId", c.id)}
                        >
                          {c.number}
                        </Link>
                      </td>
                      <td>{c.date}</td>
                      <td>{c.project?.name || <span className="text-muted">—</span>}</td>
                      <td>
                        {c.project?.client ? (
                          <Link
                            to={pathClient.replace(":clientId", c.project.client.id)}
                            className="fw-bold text-green"
                          >
                            {c.project.client.name}
                          </Link>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="text-dark text-cente fw-bold">{c.total_ht}</td>
                      <td>{c.tva_rate}</td>
                      <td className="text-success text-center fw-bold">{(c.total_ttc - c.total_ht).toFixed(2)}</td>
                      <td className="text-danger text-center fw-bold">{c.total_ttc}</td>
                      <td>
                        <select
                          className={`form-select form-select-sm text-white fw-semibold rounded-pill px-2 py-1 border-0 ${
                            c.status === "Draft"
                                ? "bg-dark"
                                : c.status === "Approved"
                                ? "bg-primary"
                                : c.status === "Partially Delivered"
                                ? "bg-secondary"
                                : c.status === "Delivered"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          value={c.status}
                          onChange={(e) => handleStatusChange(c.id, e.target.value)}
                        >
                          <option value="Draft">Draft</option>
                          <option value="Approved">Approved</option>
                          <option value="Partially Delivered">Partially Delivered</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Canceled">Canceled</option>
                        </select>
                      </td>
                      <td>
                            {/* ============================
                                ✔  1: Bl possède une facture
                            ============================= */}
                      </td>
                      <td>
                            {/* ============================
                                ✔  1: Bl possède un bon de commande
                            ============================= */}
                      </td>

                      {/* 🔸 Actions */}
                      <td className="text-center">
                        <div className="btn-group" role="group">
                            <button
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleTrashClick(c.id)}
                            >
                                <i className="ik ik-trash-2"></i>
                            </button>

                            <button
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEditClick(c)}
                                role="button"
                            >
                                <i className="ik ik-edit"></i>
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {/* 🔹 Afficher le total uniquement si des factures existent */}
                {deliveryNotes.length > 0 && (
                <tfoot className="table-light fw-bold">
                    <tr>
                        <td colSpan="5" className="text-end">
                            Total :
                        </td>
                        <td className="text-dark text-center">{totals.totalHT.toFixed(2)} DH</td>
                        <td></td>
                        <td className="text-success text-center">{totals.totalTVA.toFixed(2)} DH</td>
                        <td className="text-danger text-center">{totals.totalTTC.toFixed(2)} DH</td>
                        <td colSpan="3"></td>
                    </tr>
                </tfoot>
                )}
            </table>
            {pagination.total > 0 && (
                <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
                    <span>
                    Page {pagination.current_page} sur {pagination.last_page} —{" "}
                    <strong>{pagination.total}</strong> Bon de livraison
                    </span>
                    {/* per page */}
                    <div className="d-flex align-items-center gap-2">
                        <label htmlFor="perPage" className="fw-semibold mb-0">
                            Afficher :
                        </label>
                        <select
                            id="perPage"
                            className="form-select form-select-sm"
                            style={{ width: "80px" }}
                            value={pagination.per_page}
                            onChange={(e) =>
                                fetchDeliveryNotes({
                                    page: 1,
                                    perPage: Number(e.target.value),
                                    search,
                                })
                            }
                        >
                            {[5, 10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>{size}</option>
                            ))}
                        </select>
                    </div>
                    {/* Pagination */}
                    <div className="btn-group">
                        <button
                            className="btn btn-outline-secondary"
                            disabled={pagination.current_page === 1}
                            onClick={() => handlePageChange(pagination.current_page - 1)}
                        >
                            ← Précédent
                        </button>
                        {[...Array(pagination.last_page)].map((_, i) => (
                            <button
                            key={i}
                            className={`btn ${
                                pagination.current_page === i + 1 ? "btn-primary" : "btn-outline-secondary"
                            }`}
                            onClick={() => handlePageChange(i + 1)}
                            >
                            {i + 1}
                            </button>
                        ))}
                        <button
                            className="btn btn-outline-secondary"
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => handlePageChange(pagination.current_page + 1)}
                        >
                            Suivant →
                        </button>
                    </div>
                </div>
            )}
          </div>

        </div>
      </div>

      {/* ✅ Delete Modal */}
      {showDeleteModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmation</h5>
                <button
                  type="button"
                  className="close"
                  onClick={() => setShowDeleteModal(false)}
                >
                  <span>&times;</span>
                </button>
              </div>
              <div className="modal-body">
                Êtes-vous sûr de vouloir supprimer ce Bon de livraison ?
              </div>
              <div className="modal-footer">
                <button onClick={confirmDelete} className="btn btn-danger">
                  Oui, supprimer
                </button>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="btn btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
        {/* DeliveryNote Add Modal*/}
            {showDeliveryNoteModal && (
                <DeliveryNoteAddModal
                    show={showDeliveryNoteModal}
                    onClose={closeDeliveryNoteAddModal}
                    deliverynote={editingDeliveryNote}
                    isEditing={isEditing}
                    onAdded={(message) => {
                        fetchDeliveryNotes(); // ✅ تحديث البيانات مباشرة من الـ context
                        setMessages({ success: message, error: null });
                        setEditingDeliveryNote(null);
                        setIsEditing(false);
                        setTimeout(() => setMessages({ success: null, error: null }), 3000); // ✅ التعديل هنا
                    }}
                />
            )}
            {/*showAttachModal && (
                <DevisAttachModal
                    show={showAttachModal}
                    onClose={() => setShowAttachModal(false)}
                    onSelect={(data) => {
                        fetchPurchaseOrders();
                        //setMessages({ success: data, error: null });
                        console.log(data)
                        setShowAttachModal(false);
                    }}
                    purchase_order_id={poToAttach.id}
                />
            )}
            {showDevisModal && selectedPurchaseOrder && (
                <DevisCreateModal
                    show={showDevisModal}
                    onClose={() => {
                        //setShowDevisModal(false);
                        //setSelectedPurchaseOrder(null);
                        closeDevisModal();
                        fetchPurchaseOrders(); // تحديث الجدول
                    }}
                    purchaseOrder={selectedPurchaseOrder}
                />
            )*/}
    </>
  );
}

