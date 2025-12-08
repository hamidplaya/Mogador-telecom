//PaymentsList.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePayments } from "../../context/PaymentContext";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import PaymentModal from "../invoices/PaymentModal";
import SelectInvoiceModal from "./SelectInvoiceModal";
import { exportPaymentsListPdf } from "../../print/exportPaymentsListPdf";
import { Link } from "react-router-dom";
import { Route_Clientdashboard, Route_Invoicedashboard } from "../../router";
import PaymentsWidgets from "./PaymentsWidgets";
import PaymentTransactionModal from "./PaymentTransactionModal";
import { TransactionsProvider } from "../../context/TransactionContext";

const METHOD_COLORS = {
  cash: "success",
  check: "warning",
  bill: "info",
  bank: "primary",
};

export default function PaymentsList() {
  const {
    payments,
    refreshPayments,
    pagination,
    search,
    setSearch,
    fetchPayments,
    loading,
    deletePayment,
  } = usePayments();

  const pathInvoice = Route_Invoicedashboard;
  const pathClient = Route_Clientdashboard;

  /** -------------------- 🔎 Search Debounce -------------------- */
  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
        fetchPayments({ page: 1, search, signal: controller.signal });
    }, 400);

    return () => {
        clearTimeout(delayDebounce);
        controller.abort();
    };
  }, [search]);

  /** -------------------- handle Page Change -------------------- */
  const handlePageChange = useCallback(
    (newPage) => {
      if (newPage >= 1 && newPage <= pagination.last_page) {
        fetchPayments({ page: newPage, search });
      }
    },
    [pagination.last_page, search]
  );

  /** -------------------- 🏗️ State Modals & Messages -------------------- */
  const [errorMessage, setErrorMessage] = useState(null);
  const [addMessage, setAddMessage] = useState(null);

  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [paymentIdToDelete, setPaymentIdToDelete] = useState(null);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [showSelectInvoiceModal, setShowSelectInvoiceModal] = useState(false);

  /** -------------------- 💳 Payment Modal -------------------- */
  const openPaymentModal = useCallback((invoice) => {
    setSelectedInvoice(invoice);
    setShowPaymentModal(true);
  }, []);


  const closePaymentModal = useCallback(() => {
    setSelectedInvoice(null);
    setEditingPayment(null);
    setIsEditing(false);
    setShowPaymentModal(false);
  }, []);
  /** ---------------- Edit Payment ---------------- */
    const [editingPayment, setEditingPayment] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((payment) => {
        setEditingPayment(payment);
        setIsEditing(true);
        openPaymentModal(payment.invoice || null);
    }, []);


  /** -------------------- 🗑️ Delete Payment -------------------- */
  const handleTrashClick = useCallback((id) => {
    setPaymentIdToDelete(id);
    setShowConfirmationModal(true);
  }, []);

  /* suppresions */

  const confirmDelete = useCallback(async () => {
    try {
        const { message, errors: apiErrors } = await deletePayment(paymentIdToDelete);
        if (apiErrors) setErrorMessage(apiErrors);
        else {
        setErrorMessage(null);
        setAddMessage(message);
        refreshPayments(); // ✅ تحديث بعد الحذف
        setTimeout(() => setAddMessage(null), 3000);
        }
    } catch (error) {
        setErrorMessage(error.response?.data?.message || "Erreur inconnue");
    } finally {
        setShowConfirmationModal(false);
        setPaymentIdToDelete(null);
    }
    }, [deletePayment, paymentIdToDelete, refreshPayments]);

  const cancelDelete = useCallback(() => {
    setShowConfirmationModal(false);
    setPaymentIdToDelete(null);
  }, []);

  /** -------------------- 🧾 Select Invoice -------------------- */
  const handleSelectInvoice = useCallback((invoice) => {
    setShowSelectInvoiceModal(false);
    openPaymentModal(invoice);
  }, [openPaymentModal]);

  /* stats */
    const stats = useMemo(() => {
        if (!payments?.length)
            return {
            totalAmount: 0,
            totalCount: 0,
            averageAmount: 0,
            totalsByClient: [],
            totalsByInvoice: [],
            totalsByMethod: [],
            };

        let totalAmount = 0;
        const byClient = {}, byInvoice = {}, byMethod = {};

        for (const p of payments) {
            const amount = parseFloat(p.amount) || 0;
            totalAmount += amount;

            // --- Client ---
            const clientName = p.client?.name || "—";
            const invoiceTotal = parseFloat(p.invoice?.total_amount || 0);
            const paid = parseFloat(p.invoice?.payments_sum_amount || 0);
            const rest = invoiceTotal - paid;

            if (!byClient[clientName]) {
            byClient[clientName] = { name: clientName, totalInvoices: 0, totalPaid: 0, totalRest: 0 };
            }
            byClient[clientName].totalInvoices += invoiceTotal;
            byClient[clientName].totalPaid += amount;
            byClient[clientName].totalRest += rest;

            // --- Invoice ---
            const invoiceNumber = p.invoice?.number || "—";
            if (!byInvoice[invoiceNumber]) {
            byInvoice[invoiceNumber] = {
                name: invoiceNumber,
                totalInvoices: parseFloat(p.invoice?.total_amount || 0),
                totalPaid: 0,
                totalRest: 0,
            };
            }
            byInvoice[invoiceNumber].totalPaid += amount;
            byInvoice[invoiceNumber].totalRest =
            byInvoice[invoiceNumber].totalInvoices - byInvoice[invoiceNumber].totalPaid;

            // --- Method ---
            const method = p.method || "—";
            if (!byMethod[method]) {
            byMethod[method] = { name: method, total: 0, count: 0 };
            }
            byMethod[method].total += amount;
            byMethod[method].count += 1;
        }

        const sortAndTakeTop = (obj, key = "totalPaid") =>
            Object.values(obj)
            .sort((a, b) => (b[key] || 0) - (a[key] || 0))
            .slice(0, 5);

        return {
            totalAmount,
            totalCount: payments.length,
            averageAmount: totalAmount / payments.length,
            totalsByClient: sortAndTakeTop(byClient),
            totalsByInvoice: sortAndTakeTop(byInvoice),
            totalsByMethod: sortAndTakeTop(byMethod, "total"),
        };
    }, [payments]);



  /** -------------------- 📄 Export PDF -------------------- */
  const [pdfOrientation, setPdfOrientation] = useState("portrait");

  const handleDownloadPdf = useCallback(() => {
    const columns = ["#", "Date", "Référence", "Facture", "Client", "Montant", "Méthode"];
    const rows = payments.map((pay, i) => [
      i + 1,
      new Date(pay.payment_date).toLocaleDateString(),
      pay.method === "check" && pay.cheque
        ? pay.cheque.check_number
        : pay.method === "bill" && pay.bill
        ? pay.bill.bill_number
        : pay.method === "bank" && pay.bank
        ? pay.bank.reference_number
        : pay.reference || "—",
      pay.invoice?.number || "-",
      pay.client?.name || "-",
      parseFloat(pay.amount || 0).toFixed(2),
      pay.method,
    ]);

    exportPaymentsListPdf("Liste des paiements", columns, rows, {
      orientation: pdfOrientation,
      totals:stats,
    });
  }, [payments, pdfOrientation, stats]);

  // ---- 🏦 Transaction Modal State ----
const [showTransactionModal, setShowTransactionModal] = useState(false);
const [selectedPaymentForTransaction, setSelectedPaymentForTransaction] = useState(null);
// ✅ : transaction اللي غادي نعدلها
const [editingTransaction, setEditingTransaction] = useState(null);
const [isEditingTransaction, setIsEditingTransaction] = useState(false);

  const handleTransactionClick = useCallback((payment) => {
    // Mode ADD Transaction
    setSelectedPaymentForTransaction(payment);
    setEditingTransaction(null);
    setIsEditingTransaction(false);
    setShowTransactionModal(true);
  }, []);

  const handleEditTransactionClick = useCallback((payment, transaction) => {
    // Mode EDIT Transaction
    setSelectedPaymentForTransaction(payment);
    setEditingTransaction(transaction);
    setIsEditingTransaction(true);
    setShowTransactionModal(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setSelectedPaymentForTransaction(null);
    setEditingTransaction(null);
    setIsEditingTransaction(false);
    setShowTransactionModal(false);
  }, []);

  /** -------------------- 🖼️ Render -------------------- */
  return (
    <>
      {/* 🔹 afficher les widgets seulement si des factures existent */}
              {payments.length > 0 && <PaymentsWidgets totals={stats} loading={loading} />}

      <div className="card mt-3 shadow-sm">
        {/* Header */}
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4>Liste des paiements</h4>
          <div className="d-flex align-items-center gap-2">
            {pagination.total > 0 && (
              <>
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
                <input
                    type="text"
                    className="form-control"
                    style={{ width: "220px" }}
                    placeholder="🔍 Rechercher..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
              </>
            )}

            <button className="btn btn-primary" onClick={() => setShowSelectInvoiceModal(true)}>
              <i className="ik ik-plus"></i> Ajouter Paiement
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="card-body">
          {/* Messages */}
          {errorMessage && (
            <div className="alert alert-warning alert-dismissible fade show m-3" role="alert">
              {typeof errorMessage === "string" ? errorMessage : errorMessage?.message || "Erreur"}
              <button type="button" className="btn-close" onClick={() => setErrorMessage(null)} />
            </div>
          )}
          {addMessage && <div className="alert alert-success m-3">{addMessage}</div>}

          {loading ? (
            <p>⏳ Chargement...</p>
          ) : payments.length > 0 ? (
            <>
              {/* Table */}
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Référence</th>
                    <th>Facture</th>
                    <th>Client</th>
                    <th>Montant</th>
                    <th>Méthode</th>
                    <th>Détails</th>
                    <th>Transactions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p, index) => {
                    const tooltipId = `tooltip-${p.id}`;
                    const tooltipbkId = `tooltipbk-${p.id}`;
                    return (
                      <tr key={p.id}>
                        <td>{(pagination.current_page - 1) * pagination.per_page + index + 1}</td>
                        <td>{new Date(p.payment_date).toLocaleDateString()}</td>
                        <td>
                            {p.method === "check" && p.cheque && p.cheque.check_image_url ? (
                                <img
                                    src={
                                        p.cheque?.check_image_url || ""
                                    }
                                    alt={p.cheque?.check_number || "-"}
                                    className="rounded-circle border"
                                    style={{ width: 40, height: 40, objectFit: "cover" }}
                                />
                          ) : (
                            "-"
                          )}
                          {/*p.method === "check" && p.cheque
                            ? p.cheque.check_number
                            : p.method === "bill" && p.bill
                            ? p.bill.bill_number
                            : p.method === "bank" && p.bank
                            ? p.bank.transaction_number
                            : p.reference || "—"*/}

                        </td>
                        <td>
                          <Link
                            to={pathInvoice.replace(":invoiceId", p.invoice?.id)}
                            className="fw-semibold text-primary"
                          >
                            {p.invoice?.number || "—"}
                          </Link>
                        </td>
                        <td>
                          {p.client ? (
                            <Link
                              to={pathClient.replace(":clientId", p.client.id)}
                              className="text-success text-decoration-none"
                            >
                              {p.client.name || "—"}
                            </Link>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td>{parseFloat(p.amount).toLocaleString()} DH</td>
                        <td>
                          <span
                            className={`badge bg-${METHOD_COLORS[p.method] || "secondary"} text-uppercase`}
                          >
                            {p.method}
                          </span>
                        </td>

                        {/* Details Tooltip */}
                        <td>
                          {p.method === "check" && p.cheque ? (
                            <>
                              <span data-tooltip-id={tooltipId} className="badge bg-info">
                                Chèque #{p.cheque.check_number}
                              </span>
                              <Tooltip id={tooltipId} place="top" className="max-w-xs">
                                <div>
                                  <strong>Banque:</strong> {p.cheque.bank_name || "—"} <br />
                                  <strong>Numéro du chèque:</strong> {p.cheque.check_number} <br />
                                  <strong>Date d'émission:</strong> {new Date(p.cheque.issue_date).toLocaleDateString()|| "—"} <br />
                                  <strong>Date d'échéance:</strong> {new Date(p.cheque.due_date).toLocaleDateString()|| "—"} <br />
                                </div>
                              </Tooltip>
                            </>
                          ) : p.method === "bill" && p.bill ? (
                            <>
                              <span data-tooltip-id={tooltipId} className="badge bg-warning">
                                Bill #{p.bill.bill_number}
                              </span>
                              <Tooltip id={tooltipId}>
                                <div>
                                    {/*<strong>Banque:</strong> {p.bill.bank_name || "—"} <br />*/}
                                    <strong>Numéro du Bill:</strong> {p.bill.bill_number} <br />
                                    <strong>Date d'émission:</strong> {new Date(p.bill.issue_date).toLocaleDateString()|| "—"} <br />
                                    <strong>Date d'échéance:</strong> {new Date(p.bill.due_date).toLocaleDateString()|| "—"} <br />
                                </div>
                              </Tooltip>
                            </>
                          ) : p.method === "bank" && p.bank ? (
                            <>
                              <span data-tooltip-id={tooltipId} className="badge bg-success">
                                Bank #{p.bank.transaction_number}
                              </span>
                              <Tooltip id={tooltipId}>
                                <div>
                                  <strong>Référence:</strong> {p.bank.transaction_number} <br />
                                  <strong>Banque:</strong> {p.bank.bank_name || "—"}<br />
                                  <strong>Date de transfert:</strong> {p.bank.transfer_date || "—"}<br />
                                  <strong>Date de paiement:</strong> {p.payment_date || "—"}
                                </div>
                              </Tooltip>
                            </>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                         {/* Bank Tooltip */}
                      <td>
                            {p.transactions[0] && p.transactions.length > 0 ? (
                                <>
                                    <div className="btn-group" role="group">
                                        <span data-tooltip-id={tooltipbkId} className="badge bg-dark">
                                            Desc #{p.transactions[0]?.description || "-"}
                                        </span>
                                        <Tooltip id={tooltipbkId} place="top" className="max-w-xs">
                                            <div>
                                            <strong>Banque:</strong> {p.transactions[0]?.bank_account?.name || "-"} <br />
                                            <strong>Date de transaction:</strong>{" "}
                                            {new Date(p.transactions[0]?.transaction_date).toLocaleDateString()|| "-"}
                                            </div>
                                        </Tooltip>
                                        {/* زر Edit Transaction (مثال: تعديل أول transaction) */}
                                        <button
                                            className="btn btn-sm btn-outline-secondary"
                                            title="Modifier la première transaction"
                                            onClick={() =>
                                                handleEditTransactionClick(
                                                p,
                                                p.transactions[0]
                                                )
                                            }
                                        >
                                            <i className="ik ik-edit-2"></i>
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <span className="text-muted">Aucun</span>
                            )}
                        </td>
                        {/* Actions */}
                        <td className="text-center">
                            <div className="btn-group" role="group">
                                {/* زر Transaction الجديد (ADD) */}
                                <button
                                    className={`btn btn-sm ${
                                        p.transactions && p.transactions.length > 0 ? "btn-outline-secondary" : "btn-outline-primary"
                                    }`}
                                    title="Transactions bancaires"
                                    onClick={() => handleTransactionClick(p)}
                                >

                                    <i
                                        className="ik ik-repeat "
                                        title={` ${
                                            p.transactions && p.transactions.length > 0 ? p.transactions.length : ""
                                        }`}
                                    >
                                    </i>

                                </button>
                                <button
                                        className="btn btn-sm btn-outline-primary"
                                        title="Modifier"
                                        onClick={() => handleEditClick(p)}
                                >
                                    <i className="ik ik-edit"></i>
                                </button>
                                <button className="btn btn-sm btn-outline-danger" onClick={() => handleTrashClick(p.id)}>
                                    <i className="ik ik-trash-2"></i>
                                </button>
                            </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Footer */}
                <tfoot className="table-light">
                  <tr>
                    <th colSpan="5" className="text-end">Total:</th>
                    <th>{stats.totalAmount.toLocaleString()} DH</th>
                    <th colSpan="3"></th>
                  </tr>
                </tfoot>
              </table>

              {/* Pagination */}
              <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                <span>
                  Page {pagination.current_page} sur {pagination.last_page} —{" "}
                  <strong>{pagination.total}</strong> paiements
                </span>

                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="perPage" className="mb-0 fw-bold">Afficher :</label>
                  <select
                    id="perPage"
                    className="form-select form-select-sm"
                    style={{ width: "80px" }}
                    value={pagination.per_page}
                    onChange={(e) => fetchPayments({ page: 1, perPage: Number(e.target.value) })}
                  >
                    {[5, 10, 25, 50, 100].map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>

                <div className="btn-group">
                  <button
                    className="btn btn-outline-secondary"
                    disabled={pagination.current_page === 1}
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                  >← Précédent</button>

                  {[...Array(pagination.last_page)].map((_, i) => (
                    <button
                      key={i}
                      className={`btn ${pagination.current_page === i + 1 ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    className="btn btn-outline-secondary"
                    disabled={pagination.current_page === pagination.last_page}
                    onClick={() => handlePageChange(pagination.current_page + 1)}
                  >Suivant →</button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-muted">Aucun paiement trouvé.</p>
          )}
        </div>
      </div>

      {/* Modals */}
      {showConfirmationModal && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmation</h5>
                <button type="button" className="close" onClick={cancelDelete}>
                  <span>&times;</span>
                </button>
              </div>
              <div className="modal-body">
                <p>Êtes-vous sûr de vouloir supprimer ce paiement ?</p>
              </div>
              <div className="modal-footer">
                <button onClick={confirmDelete} className="btn btn-danger">Oui, Supprimer</button>
                <button onClick={cancelDelete} className="btn btn-secondary">Annuler</button>
              </div>
            </div>
          </div>
        </div>
      )}
        {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
                show={showPaymentModal}
                onClose={closePaymentModal}
                invoice={selectedInvoice}
                payment={editingPayment}
                isEditing={isEditing}
                onAdded={(message) => {
                    refreshPayments(); // ✅ تحديث البيانات مباشرة من الـ context
                    setAddMessage(message);
                    setEditingPayment(null);
                    setIsEditing(false);
                    setErrorMessage(null);
                    setTimeout(() => setAddMessage(null), 3000); // 🔄 تنظيف الرسالة بعد 3 ثواني
                }}
        />
       )}

       {/* Select Invoic eModal */}
       {showSelectInvoiceModal && (
        <SelectInvoiceModal
            show={showSelectInvoiceModal}
            onClose={() => setShowSelectInvoiceModal(false)}
            onSelect={handleSelectInvoice}
        />
      )}
        {/* Payment Transaction Modal */}
        {showTransactionModal && (
            <TransactionsProvider>
                <PaymentTransactionModal
                show={showTransactionModal}
                onClose={closeTransactionModal}
                payment={selectedPaymentForTransaction}
                onSaved={() => {
                    refreshPayments();
                }}
                isEditing={isEditingTransaction}          // ✅ نبعث وضعية التعديل
                selectedTransation={editingTransaction}   // ✅ نبعث الترانزاكشن
                />
            </TransactionsProvider>
            )}
         {/* Custom Styles */}
        <style jsx="true">{`
            .react-tooltip {
                background-color: #212529 !important;
                color: #f8f9fa !important;
                font-size: 13px;
                border-radius: 8px;
                padding: 8px 10px;
                max-width: 260px;
            }

            .react-tooltip .border-bottom {
            border-color: rgba(255, 255, 255, 0.1) !important;
            }
        `}</style>
    </>
  );
}
