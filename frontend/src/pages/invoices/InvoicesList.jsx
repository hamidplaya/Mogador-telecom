//InvoicesList.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInvoices } from "../../context/InvoicesContext";
import InvoiceAdd from "./InvoiceAdd";
import PaymentModal from "./PaymentModal";
import {
  Route_Clientdashboard,
  Route_Invoicedashboard,
  Route_Projectdashboard,
} from "../../router";
import InvoicesWidgets from "./InvoicesWidgets";
import InvoiceDevisAdd from "./dashboard/InvoiceDevisAdd";
import { exportInvoicesPdf } from "../../print/exportInvoicePdf";

export default function InvoicesList() {
  const {
    invoices,
    deleteInvoice,
    searchInvoices,
    fetchInvoices,
    pagination,
    loading,
    updateInvoiceStatus,
    detachDevis,
    updateInvoiceDate,
  } = useInvoices();

  const [perPage, setPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [invoiceIdToDelete, setInvoiceIdToDelete] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [addMessage, setAddMessage] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [devisIdToDetach, setDevisIdToDetach] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");

  const pathInvoice = Route_Invoicedashboard;
  const pathClient = Route_Clientdashboard;
  const pathProject = Route_Projectdashboard;

  /** -------------------- 🔎 Search Debounce -------------------- */
  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
        fetchInvoices({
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
  // Totaux globaux
  const totalAmount = invoices.reduce(
    (sum, p) => sum + parseFloat(p.total_amount || 0),
    0
  );
  const totalPaid = invoices.reduce(
    (sum, p) => sum + parseFloat(p.payments_sum_amount || 0),
    0
  );
  const totalRest = totalAmount - totalPaid;

  // 🔹 Totaux par Projet
  const totalsByProject = invoices.reduce((acc, inv) => {
    const projectName = inv.devis[0]?.project?.name || "—";
    if (!acc[projectName]) {
      acc[projectName] = { totalAmount: 0, totalPaid: 0, totalRest: 0 };
    }
    acc[projectName].totalAmount += parseFloat(inv.total_amount || 0);
    acc[projectName].totalPaid += parseFloat(inv.payments_sum_amount || 0);
    acc[projectName].totalRest =
      acc[projectName].totalAmount - acc[projectName].totalPaid;
    return acc;
  }, {});

  // 🔹 Totaux par Client
  const totalsByClient = invoices.reduce((acc, inv) => {
    const clientName = inv.devis[0]?.project?.client?.name || "—";
    if (!acc[clientName]) {
      acc[clientName] = { totalAmount: 0, totalPaid: 0, totalRest: 0 };
    }
    acc[clientName].totalAmount += parseFloat(inv.total_amount || 0);
    acc[clientName].totalPaid += parseFloat(inv.payments_sum_amount || 0);
    acc[clientName].totalRest =
      acc[clientName].totalAmount - acc[clientName].totalPaid;
    return acc;
  }, {});

  // 🔹 Totaux par Statut
  const totalsByStatus = invoices.reduce((acc, inv) => {
        const status = inv.status || "Non défini";
        if (!acc[status]) {
        acc[status] = { totalAmount: 0, totalPaid: 0, totalRest: 0, count: 0 };
        }
        acc[status].totalAmount += parseFloat(inv.total_amount || 0);
        acc[status].totalPaid += parseFloat(inv.payments_sum_amount || 0);
        acc[status].totalRest =
        acc[status].totalAmount - acc[status].totalPaid;
        acc[status].count += 1;
        return acc;
    }, {});

    return {
        totalAmount,
        totalPaid,
        totalRest,
        totalsByProject,
        totalsByClient,
        totalsByStatus,
    };
  }, [invoices]);


  /* حذف Detach Devis */
  // 🟡 عند الضغط على زر فصل Devis
    const handleDetachClick = useCallback((id) => {
    setDevisIdToDetach(id);
    setInvoiceIdToDelete(null); // تأكد من عدم التداخل
    setShowModal(true);
    }, []);

  const confirmDetach = async () => {
    try {
        const { message, errors: apiErrors } = await detachDevis(devisIdToDetach);
        if (apiErrors) {
            setErrorMessage(apiErrors);
        } else {
            setErrorMessage(null);
            setAddMessage(message);
            fetchInvoices();
            setShowModal(false);
            setDevisIdToDetach(null);
        }
    } catch (error) {
        setErrorMessage(error.response?.data?.message || "Erreur inconnue");
    } finally {
        setShowModal(false);
        setDevisIdToDetach(null);
    }
  };
  /*---------------------------------*/
  const handleStatusChange = useCallback(
    async (invoiceId, newStatus) => {
      try {
        const { message, errors } = await updateInvoiceStatus(invoiceId, newStatus);
        setErrorMessage(errors || null);
        if (!errors) setAddMessage(message);
        await fetchInvoices(pagination.current_page, perPage);
      } catch (error) {
        setErrorMessage(error.message || "Erreur inattendue");
      }
    },
    [fetchInvoices, pagination.current_page, perPage, updateInvoiceStatus]
  );
  /*handleS updateInvoiceDate */
  const handleupdateInvoiceDate = useCallback(
    async (invoiceId, newDate) => {
      try {
        const { message, errors } = await updateInvoiceDate(invoiceId, newDate);
        setErrorMessage(errors || null);
        if (!errors) setAddMessage(message);
        await fetchInvoices(pagination.current_page, perPage);
      } catch (error) {
        setErrorMessage(error.message || "Erreur inattendue");
      }
    },
    [fetchInvoices, pagination.current_page, perPage, updateInvoiceDate]
  );

  /** -------------------- 🧾 Pagination -------------------- */
  const handlePageChange = useCallback(
        (newPage) => {
            if (newPage >= 1 && newPage <= pagination.last_page) {
            fetchInvoices({
                page: newPage,
                search,
            });
            }
        },
        [pagination.last_page, search]
  );

  const handleDeleteConfirm = async () => {
    try {
      const { message, errors } = await deleteInvoice(invoiceIdToDelete);
      setErrorMessage(errors || null);
      if (!errors){
        setAddMessage(message);
        fetchInvoices(pagination.current_page, perPage);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Erreur suppression");
    } finally {
      setShowModal(false);
      setInvoiceIdToDelete(null);
    }
  };

    /** -------------------- 📄 Export PDF -------------------- */
  const [pdfOrientation, setPdfOrientation] = useState("portrait");

  const handleDownloadPdf = useCallback(() => {
    const columns = [
            "#",
            "Numéro Facture",
            "Type",
            "Date",
            "Client",
            "Projet",
            "Montant total",
            "Payé",
            "Reste",
            "Statut"
        ];

    const rows = invoices.map((inv, i) => [
        i + 1,
        inv.number,
        inv.type,
        inv.date,
        inv.devis[0]?.project?.client?.name || "-",
        inv.devis[0]?.project?.name || "-",
        parseFloat(inv.total_amount || 0).toFixed(2),
        parseFloat(inv.payments_sum_amount || 0).toFixed(2),
        (
        parseFloat(inv.total_amount || 0) -
        parseFloat(inv.payments_sum_amount || 0)
        ).toFixed(2),
        inv.status,
        ]);

    exportInvoicesPdf("Liste des Factures", columns, rows, {
            orientation: pdfOrientation, // ✅ direction choisie
            totals: {                     // ✅ regroupé proprement
            totalAmount: totals.totalAmount,
            totalPaid: totals.totalPaid,
            totalRest: totals.totalRest,
            },
    });
  }, [invoices, pdfOrientation, totals]);


  /** -------------------- ⏱ Auto Clear Messages -------------------- */
  useEffect(() => {
    if (addMessage || errorMessage) {
      const timer = setTimeout(() => {
        setAddMessage(null);
        setErrorMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [addMessage, errorMessage]);

  /** -------------------- 💰 Payment Modal -------------------- */
  const openPaymentModal = (invoice) => {
    if (!invoice.devis || invoice.devis.length === 0) {
        setErrorMessage(`❌ Impossible de créer un paiement : la facture ${invoice.number} n’a aucun devis associé.`);
        return;
    }
    setSelectedInvoice(invoice);
    setShowPaymentModal(true);
  };
  const closePaymentModal = () => {
    setSelectedInvoice(null);
    setShowPaymentModal(false);
    fetchInvoices();
  };



  /** -------------------- Associer devis -------------------- */
  const [showDevisModal, setShowDevisModal] = useState(false);
  const handleAddDevisClick = (inv) => {
     setSelectedInvoice(inv);
     setShowDevisModal(true);
  };

  /** -------------------- 🖼️ Render -------------------- */
  return (
    <>
      {/* 🔹 afficher les widgets seulement si des factures existent */}
        {invoices.length > 0 && <InvoicesWidgets totals={totals} />}

      <div className="card mt-3 shadow-sm">
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h4 className="mb-0 fw-bold">📄 Liste des Factures</h4>
           <div className="d-flex justify-content-end mb-2">
                <button
                className="btn btn-success"
                onClick={() => setShowAddModal(true)}
                >
                ➕ Nouvelle Facture
                </button>
            </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/*pagination.total > 0 && (*/}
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
                    {/* 🔹 Rechercher */}
                    <input
                        type="text"
                        className="form-control"
                        style={{ width: "220px" }}
                        placeholder="🔍 Rechercher..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {/* 🔹 Statuts */}
                    <select
                        className="form-select form-select-sm"
                        style={{ width: "100px" }}
                        onChange={(e) => searchInvoices(e.target.value, 1, perPage)}
                    >
                        <option value="">Statuts</option>
                        <option value="Paid">Payées</option>
                        <option value="Sent">Envoyées</option>
                        <option value="Draft">Brouillons</option>
                        <option value="Canceled">Annulées</option>
                    </select>
            </>
            {/*)}*/}
          </div>
        </div>

        <div className="card-body">
          {errorMessage && <div className="alert alert-warning">{errorMessage}</div>}
          {addMessage && <div className="alert alert-success">{addMessage}</div>}

           <div className="table-responsive">
            <table className="table table-striped table-hover align-middle shadow-sm border rounded-3">
              <thead className="bg-gradient text-white" style={{ backgroundColor: "#00695c" }}>
                    <tr>
                    <th>#</th>
                    <th>Numéro</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Devis</th>
                    <th>Projet</th>
                    <th>Client</th>
                    <th>Total</th>
                    <th>Payé</th>
                    <th>Reste</th>
                    <th>Status</th>
                    <th>Action</th>
                    </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="11" className="text-center py-4">
                      <div className="spinner-border text-primary" />
                    </td>
                  </tr>
                ) : invoices.length > 0 ? (
                  invoices.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>
                        <Link to={pathInvoice.replace(":invoiceId", c.id)} className="fw-bold text-decoration-none text-dark">
                            <i className="ik ik-file-text text-primary me-1"></i>
                          {c.number}
                        </Link>
                      </td>
                      <td>
                            {c.type === "HT" && (
                                <span className="badge bg-warning text-dark rounded-pill px-3 py-2">
                                <i className="ik ik-tag me-1"></i> HT
                                </span>
                            )}

                            {c.type === "TTC" && (
                                <span className="badge bg-primary text-white rounded-pill px-3 py-2">
                                <i className="ik ik-check-circle me-1"></i> TTC
                                </span>
                            )}
                      </td>
                      <td>
                        {/*c.date*/}
                        <input
                            type="date"
                            className="form-control form-control-sm border-0 bg-light shadow-sm "
                            value={c.date}
                            onChange={(e) => handleupdateInvoiceDate(c.id, e.target.value)}
                        />
                      </td>
                      <td>
                            {c.devis && c.devis.length > 0 ? (
                                c.devis.map((d) => (
                                <div key={d.id} className="d-flex align-items-center gap-2 mb-1">
                                    <span className="badge bg-info-subtle text-info px-2 py-1">{d.number}</span>
                                    <i
                                    className="ik ik-trash text-danger cursor-pointer"
                                    title="Détacher ce devis"
                                    role="button"
                                    onClick={() => handleDetachClick(d.pivot.id, d)}
                                    ></i>
                                </div>
                                ))
                            ) : (
                                <span className="text-muted small">Aucun devis associé</span>
                            )}
                      </td>
                      <td>
                        {c.devis[0]?.project ? (
                          <Link
                            to={pathProject.replace(":projectId", c.devis[0].project.id)}
                            className="text-success text-decoration-none fw-semibold"
                          >
                            <i className="ik ik-briefcase me-1"></i>
                            {c.devis[0].project.name}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td >
                        {c.devis[0]?.project?.client ? (
                          <Link
                            to={pathClient.replace(":clientId", c.devis[0].project.client.id)}
                            className="text-primary text-decoration-none fw-semibold"
                          >
                            <i className="ik ik-user me-1"></i>
                            {c.devis[0].project.client.name}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="fw-bold text-dark">{c.total_amount}</td>
                      <td className="fw-semibold text-success">{c.payments_sum_amount || 0}</td>
                      <td
                            className={`fw-semibold ${
                                c.total_amount - (c.payments_sum_amount || 0) > 0
                                ? "text-danger"
                                : "text-muted"
                            }`}
                            >
                            {c.total_amount - (c.payments_sum_amount || 0)}
                      </td>
                      {/* 🔸 Status */}
                      <td>
                        <select
                            className={`form-select form-select-sm text-white fw-semibold rounded-pill px-2 py-1 border-0 ${
                            c.status === "Draft"
                                ? "bg-secondary"
                                : c.status === "Sent"
                                ? "bg-info"
                                : c.status === "Paid"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                            value={c.status}
                            onChange={(e) => handleStatusChange(c.id, e.target.value)}
                        >
                            {["Draft", "Sent", "Paid", "Canceled"].map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                            ))}
                        </select>
                      </td>
                      {/* 🔸 Actions */}
                      <td className="text-center">
                        <div className="btn-group" role="group">
                            <button
                            className={`btn btn-sm ${
                                c.devis.length === 0
                                ? "btn-outline-secondary"
                                : "btn-outline-success"
                            }`}
                            title={
                                c.devis.length === 0
                                ? "Aucun devis associé"
                                : "Créer un paiement"
                            }
                            onClick={() => openPaymentModal(c)}
                            >
                            <i className="ik ik-dollar-sign"></i>
                            </button>

                            <button
                            className="btn btn-sm btn-outline-danger"
                            title="Supprimer"
                            onClick={() => {
                                setShowModal(true);
                                setInvoiceIdToDelete(c.id);
                                setDevisIdToDetach(null);
                            }}
                            >
                            <i className="ik ik-trash-2"></i>
                            </button>

                            <button
                            className="btn btn-sm btn-outline-primary"
                            title="Associer Devis"
                            onClick={() => handleAddDevisClick(c)}
                            role="button"
                            >
                            <i className="ik ik-plus"></i>
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="text-center text-muted py-4">
                      Aucune facture trouvée.
                    </td>
                  </tr>
                )}
              </tbody>

              {/* 🔹 Afficher le total uniquement si des factures existent */}
            {invoices.length > 0 && (
            <tfoot className="table-light fw-bold">
                <tr>
                <td colSpan="7" className="text-end">
                    Total :
                </td>
                <td className="text-dark">{(totals.totalAmount).toFixed(2)} </td>
                <td className="text-success">{(totals.totalPaid).toFixed(2)} </td>
                <td className="text-danger">{(totals.totalRest).toFixed(2)} </td>
                <td colSpan="2"></td>
                </tr>
            </tfoot>
            )}
            </table>
          </div>

          {pagination.total > 0 && (
                <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
                    <span>
                    Page {pagination.current_page} sur {pagination.last_page} —{" "}
                    <strong>{pagination.total}</strong> factures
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
                                fetchInvoices({
                                    page: 1,
                                    perPage: Number(e.target.value),
                                    search,
                                })
                            }
                        >
                            {[5, 10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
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
       {/* 🔴 Modal de confirmation (Delete + Detach) */}
        {showModal && (
        <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
                <div className="modal-header bg-light">
                <h5 className="modal-title text-danger">
                    {invoiceIdToDelete
                    ? "🗑️ Supprimer la Facture"
                    : devisIdToDetach
                    ? "🔗 Détacher le Devis"
                    : "Confirmation"}
                </h5>
                <button
                    type="button"
                    className="btn-close"
                    onClick={() => {
                    setShowModal(false);
                    setInvoiceIdToDelete(null);
                    setDevisIdToDetach(null);
                    }}
                />
                </div>

                <div className="modal-body">
                {invoiceIdToDelete && (
                    <p>Êtes-vous sûr de vouloir supprimer définitivement cette facture ?</p>
                )}
                {devisIdToDetach && (
                    <p>Voulez-vous vraiment détacher ce devis de la facture ?</p>
                )}
                </div>

                <div className="modal-footer">
                {invoiceIdToDelete && (
                    <button className="btn btn-danger" onClick={handleDeleteConfirm}>
                    Oui, Supprimer
                    </button>
                )}
                {devisIdToDetach && (
                    <button className="btn btn-warning" onClick={confirmDetach}>
                    Oui, Détacher
                    </button>
                )}
                <button
                    className="btn btn-secondary"
                    onClick={() => {
                    setShowModal(false);
                    setInvoiceIdToDelete(null);
                    setDevisIdToDetach(null);
                    }}
                >
                    Annuler
                </button>
                </div>
            </div>
            </div>
        </div>
        )}
        {/* Modal Add Invoice */}
        {showAddModal && (<InvoiceAdd
            show={showAddModal}
            onClose={() => {
                setShowAddModal(false);
                fetchInvoices();
            }}
        />
        )}

      {/* 💰 Modal Payment */}
      {showPaymentModal && (<PaymentModal show={showPaymentModal} onClose={closePaymentModal} invoice={selectedInvoice} />)}

      {/* Modal Add Devis */}
        {showDevisModal && (
            <InvoiceDevisAdd
                invoice={selectedInvoice}
                onClose={() => {
                    setShowDevisModal(false);
                    setSelectedInvoice(null);
                    fetchInvoices();
                }}
                invoiceid={selectedInvoice ? selectedInvoice.id : null}
            />
        )}
    </>
  );
}

