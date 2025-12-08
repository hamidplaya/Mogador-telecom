//DevisList.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDevis } from "../../context/DevisContext";
import {
  Route_Clientdashboard,
  Route_DevisDetails,
  Route_Invoicedashboard,
  Route_PurchaseOrderItems,
} from "../../router";
import InvoiceModal from "./InvoiceModal";
import { exportDevisListPdf } from "../../print/exportDevisListPdf.js";
import DevisWidgets from "./DevisWidgets.jsx";
import DevisAddModal from "./DevisAddModal.jsx";

export default function DevisList() {
  const {
    devis,
    deleteDevis,
    fetchDevis,
    pagination,
    loading,
    updateDevisStatus,
  } = useDevis();

  /** -------------------- 🧭 -------------------- */
  const [perPage, setPerPage] = useState(10);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [devisToDelete, setDevisToDelete] = useState(null);
  const [messages, setMessages] = useState({ success: null, error: null });

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedDevis, setSelectedDevis] = useState(null);
  const [search, setSearch] = useState("");

  const [showDevisModal, setshowDevisModal] = useState(false);

  const path = Route_DevisDetails;
  const pathClient = Route_Clientdashboard;
  const pathInvoice = Route_Invoicedashboard;


  const [expiredFilter, setExpiredFilter] = useState("all");
    // all | 1 (expirés) | 0 (non expirés)
  /** -------------------- 🔎 Search Debounce -------------------- */
  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
        fetchDevis({
            page: 1,
            search,
            expired: expiredFilter === "all" ? undefined : expiredFilter,
            signal: controller.signal,
        });
    }, 400);

    return () => {
        clearTimeout(delayDebounce);
        controller.abort();
    };
    }, [search, expiredFilter]);

   /** -------------------- 🧮 Totals -------------------- */
    const totals = useMemo(() => {
    // total HorTax
    const totalHT = devis.reduce(
        (sum, p) => sum + parseFloat(p.total_ht || 0),
        0
    );
    // total ttc
    const totalTTC = devis.reduce(
        (sum, p) => sum + parseFloat(p.total_ttc || 0),
        0
    );
    // total tva
    const totalTVA = totalTTC - totalHT;

    const totalsByClient = Object.values(
        devis.reduce((acc, p) => {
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
        devis.reduce((acc, p) => {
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
        devis.reduce((acc, p) => {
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
    }, [devis]);

  /** -------------------- close Devis AddModal -------------------- */

  const closeDevisAddModal = useCallback(() => {
    setEditingDevis(null);
    setIsEditing(false);
    setshowDevisModal(false);
  }, []);
  /** ---------------- Edit Project ---------------- */
    const [editingDevis, setEditingDevis] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((devis) => {
        setEditingDevis(devis);
        setIsEditing(true);
        setshowDevisModal(true);
    }, []);
  /** -------------------- 📄 Status -------------------- */
  const handleStatusChange = async (devisId, newStatus) => {
    try {
      const { message, errors } = await updateDevisStatus(devisId, newStatus);
      if (errors) throw new Error(errors);
      setMessages({ success: message, error: null });
      await fetchDevis(pagination.current_page, perPage);
    } catch (error) {
      setMessages({ success: null, error: error.message });
    }
  };
  /** -------------------- 🧾 Pagination -------------------- */
  const handlePageChange = useCallback(
        (newPage) => {
            if (newPage >= 1 && newPage <= pagination.last_page) {
            fetchDevis({
                page: newPage,
                search,
                expired: expiredFilter === "all" ? undefined : expiredFilter,
            });
            }
        },
        [pagination.last_page, search, expiredFilter]
  );

  /** -------------------- 🗑️ Delete -------------------- */
  const handleTrashClick = (id) => {
    setDevisToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      const { message, errors } = await deleteDevis(devisToDelete);
      if (errors) throw new Error(errors);
      setMessages({ success: message, error: null });
      setShowDeleteModal(false);
      await fetchDevis(pagination.current_page, perPage);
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
  const handleInvoiceClick = (e, devis) => {
    e.preventDefault();
     // ✅ تحقق من أن مبلغ الـ devis أكبر من 0 قبل السماح بإنشاء الفاتورة
    if (!devis.total_ttc || parseFloat(devis.total_ttc) <= 0) {
        setMessages({
        success: null,
        error: `Impossible de créer une facture : le devis ${devis.number} a un total de 0 DH.`,
        });
        return;
    }
    setSelectedDevis(devis);
    setShowInvoiceModal(true);
  };

  const closeInvoiceModal = () => {
    setSelectedDevis(null);
    setShowInvoiceModal(false);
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

  const hasInvoice = (devis) => devis.invoices?.length > 0;

    /** -------------------- 📄 Export PDF -------------------- */
    const [pdfOrientation, setPdfOrientation] = useState("portrait");

    const handleDownloadPdf = useCallback(() => {
      const columns = [
              "#",
              "Numéro",
              "Date",
              "Date Expiration",
              "Client",
              "Projet",
              "Montant HT",
              "Tva",
              "Montant Tva",
              "Montant TTc",
              "Statut"
          ];

      const rows = devis.map((dev, i) => [
          i + 1,
          dev.number,
          dev.date,
          dev.expiration_date || "-",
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

      exportDevisListPdf("Liste des Devis", columns, rows, {
              orientation: pdfOrientation, // ✅ direction choisie
              totals: {                     // ✅ regroupé proprement
              totalHT: totals.totalHT,
              totalTVA: totals.totalTVA,
              totalTTC: totals.totalTTC,
              },
      });
    }, [devis, pdfOrientation, totals]);

    /** Check if Devis is expired */
    const isExpired = (devisItem) => {
        if (!devisItem.expiration_date) return false;
        const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
        return devisItem.expiration_date < today;
    };

  /** -------------------- 🖼️ Render -------------------- */
  return (
    <>
        {/* 🔹 afficher les widgets seulement si des factures existent */}
                            {devis.length > 0 && <DevisWidgets totals={totals} loading={loading} />}
      <div className="card mt-3 shadow-sm">
        {/* 🔹 header */}
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h4 className="mb-0 fw-bold" >
                <i className="ik ik-briefcase me-1"></i> Liste des Devis
            </h4>
           <div className="d-flex justify-content-end mb-2">
                <button
                    className="btn btn-success"
                    onClick={() => setshowDevisModal(true)}
                >
                    <i className="ik ik-briefcase me-1"></i>Ajouter devis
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
            {/* 🔹 Filtre Expiration */}
            <select
                className="form-select form-select-sm"
                style={{ width: "180px" }}
                value={expiredFilter}
                onChange={(e) => setExpiredFilter(e.target.value)}
            >
                <option value="all">🧮 Tous les devis</option>
                <option value="1">⏰ Expirés</option>
                <option value="0">✅ Non expirés / sans date</option>
            </select>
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
                  <th>#</th><th>Numéro</th><th>Date</th><th>Date Exp</th><th>Nom de projet</th><th>Client</th>
                  <th>Montant HT</th><th>Tva</th><th>Montant Tva</th><th>Montant TTC</th><th>Status</th><th>Facture</th>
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
                  devis.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>
                        <Link className="fw-bold text-primary" to={path.replace(":devisId", c.id)}>
                          {c.number}
                        </Link>
                      </td>
                      <td>{c.date}</td>
                      <td>
                        {c.expiration_date ? (
                            <span
                            className={`badge rounded-pill px-3 py-2 ${
                                isExpired(c) ? "bg-danger" : "bg-success"
                            }`}
                            >
                            {c.expiration_date}
                            {isExpired(c) && <span className="ms-1">⏰</span>}
                            </span>
                        ) : (
                            <span className="text-muted">—</span>
                        )}
                      </td>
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
                            c.status === "Sent"
                                ? "bg-secondary"
                                : c.status === "Approved"
                                ? "bg-success"
                                : c.status === "Rejected"
                                ? "bg-danger"
                                : "bg-danger"
                            }`}
                          value={c.status}
                          onChange={(e) => handleStatusChange(c.id, e.target.value)}
                        >
                          <option value="Sent">Sent</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>

                      <td>
                        {hasInvoice(c) ? (
                          <Link
                            to={pathInvoice.replace(":invoiceId", c.invoices[0].id)}
                            title="Voir la facture"
                          >
                            <span className="fw-bold">{c.invoices[0].number}</span>
                          </Link>
                        ) : (
                          <a
                            href="#!"
                            onClick={(e) => handleInvoiceClick(e, c)}
                            title="Créer une facture"
                          >
                            <i className="ik ik-file-text f-16 text-blue"></i>
                          </a>
                        )}
                      </td>
                      <td className="text-center fw-bold">
                            {c.purchase_orders_count > 0 ? (
                                <Link className="fw-bold text-primary"
                                    to={Route_PurchaseOrderItems.replace(":PurchaseOrderId", c.purchase_orders[0]?.id)}
                                >
                                    {c.purchase_orders[0]?.number}
                                </Link>

                            ) : (
                                <span className="text-muted">—</span>
                            )}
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
                {devis.length > 0 && (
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
                    <strong>{pagination.total}</strong> devis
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
                                fetchDevis({
                                    page: 1,
                                    perPage: Number(e.target.value),
                                    search,
                                    expired: expiredFilter === "all" ? undefined : expiredFilter,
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
                Êtes-vous sûr de vouloir supprimer ce devis ?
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
        {/* Devis Add Modal*/}
            {showDevisModal && (
                <DevisAddModal
                    show={showDevisModal}
                    onClose={closeDevisAddModal}
                    devis={editingDevis}
                    isEditing={isEditing}
                    onAdded={(message) => {
                        fetchDevis(); // ✅ تحديث البيانات مباشرة من الـ context
                        setMessages({ success: message, error: null });
                        setEditingDevis(null);
                        setIsEditing(false);
                        setTimeout(() => setMessages({ success: null, error: null }), 3000); // ✅ التعديل هنا
                    }}
                />
            )}
        {/* Invoice Modal */}
            {showInvoiceModal && (
                <InvoiceModal
                    show={showInvoiceModal}
                    //onClose={closeInvoiceModal}
                    onClose={() => {
                        fetchDevis(); // ✅ تحديث البيانات مباشرة من الـ context
                        closeInvoiceModal();
                    }}
                    devis={selectedDevis}
                />
            )}
    </>
  );
}

