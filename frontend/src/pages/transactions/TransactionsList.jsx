//TransactionsList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import Pagination from "../../components/Pagination";
import { exportDevisListPdf } from "../../print/exportDevisListPdf";
import { useTransactions } from "../../context/TransactionContext";
import TransactionsWidgets from "./TransactionsWidgets";
// import { TransactionsProvider } from "../../context/TransactionContext";
// import PaymentTransactionModal from "../payments/PaymentTransactionModal"; // لو بغيت تستعمل المودال ديالك

export default function TransactionsList() {
  const {
    transactions,
    deleteTransaction,
    fetchTransactions,
    loading,
    pagination,
  } = useTransactions();

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ success: null, error: null });
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  /* --------------------------------------------
   *   🔍 SEARCH with Debounce
   -------------------------------------------- */
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        fetchTransactions({
          page: 1,
          search: term,
          perPage: pagination.per_page, // يستعمل القيمة الحالية فقط
        });
      }, 500),
    [fetchTransactions, pagination.per_page]
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  // load first page
  useEffect(() => {
    fetchTransactions({
      page: 1,
      search: "",
      perPage: pagination.per_page || 10,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------------------------
   *   🧾 Pagination Backend
   -------------------------------------------- */
  const handlePageChange = (page) => {
    // في حالة per_page = all ماغاديش يكون عندنا صفحات متعددة
    if (pagination.per_page === "all") return;
    fetchTransactions({
      page,
      search,
      perPage: pagination.per_page,
    });
  };

  const handlePerPageChange = (size) => {
    const perPage = size === "all" ? "all" : Number(size);
    fetchTransactions({
      page: 1,
      search,
      perPage,
    });
  };

  /* --------------------------------------------
   *   (TOTAL)
   -------------------------------------------- */
  const totals = useMemo(() => {
    const Amount = transactions.reduce(
      (sum, t) => sum + parseFloat(t.amount || 0),
      0
    );
    return {
      Amount,
    };
  }, [transactions]);

  /* --------------------------------------------
   *   🧹 Modal Controls
   -------------------------------------------- */
  const closeModal = () => {
    setEditingItem(null);
    setIsEditing(false);
    setShowModal(false);
  };

  const handleEditClick = (transaction) => {
    setEditingItem(transaction);
    setIsEditing(true);
    setShowModal(true);
  };

  /* --------------------------------------------
   *   ❌ DELETE transactions
   -------------------------------------------- */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer cette transaction ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteTransaction(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchTransactions({
            page:
              pagination.per_page === "all"
                ? 1
                : pagination.current_page || 1,
            search,
            perPage: pagination.per_page,
          });
        }
      }
    },
    [deleteTransaction, fetchTransactions, pagination.current_page, pagination.per_page, search]
  );

  /* --------------------------------------------
   *   📤 PDF EXPORT
   -------------------------------------------- */
  const [pdfOrientation, setPdfOrientation] = useState("portrait");

  const handleDownloadPdf = useCallback(() => {
    const columns = [
      "ID",
      "Date",
      "Le titulaire",
      "Banque",
      "Compte",
      "Paiement",
      "Facture",
      "Type",
      "Montant",
      "Description",
    ];

    const rows = transactions.map((t) => [
      t.id,
      t.transaction_date
        ? new Date(t.transaction_date).toLocaleDateString()
        : "",
      t.bank_account?.name || "",
      t.bank_account?.bank_name || "",
      t.bank_account?.account_number || "",
      t.payment ? `${t.payment.id} - ${t.payment.method}` : "",
      t.payment?.invoice?.number || "",
      t.type || "",
      parseFloat(t.amount || 0).toFixed(2),
      t.description || "",
    ]);

    exportDevisListPdf("Liste des transactions bancaires", columns, rows, {
      orientation: pdfOrientation,
      totals: {
        Amount: totals.Amount,
      },
    });
  }, [transactions, pdfOrientation, totals]);

  /* --------------------------------------------
   *   Helpers
   -------------------------------------------- */
  const formatAmount = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  /* --------------------------------------------
   *   🖼️ RENDER
   -------------------------------------------- */
  return (
    <>
      {/* Widgets لو بغيت تزيد داشبورد*/}
          {transactions.length > 0 && (
            <TransactionsWidgets totals={totals} loading={loading} count={transactions.length} />
          )}


      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">💰 Transactions bancaires</h4>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher (banque, compte, facture, type...)"
                style={{ minWidth: "260px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>

            {/* Add Button (لو عندك مودال Add/Edit) */}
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
            <div className="alert alert-warning alert-dismissible fade show m-3">
              {message.error}
              <button
                type="button"
                className="btn-close"
                onClick={() =>
                  setMessage((prev) => ({ ...prev, error: null }))
                }
              ></button>
            </div>
          )}
          {message.success && (
            <div className="alert alert-success m-3">{message.success}</div>
          )}

          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Le titulaire</th>
                  <th>Banque</th>
                  <th>N° Compte</th>
                  <th>Paiement</th>
                  <th>N° Facture</th>
                  <th>Client</th>
                  <th>Type</th>
                  <th>Montant</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="11" className="text-center py-4">
                      <div className="spinner-border text-primary"></div>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="text-center text-muted py-4">
                      Aucune transaction trouvée.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      <td>
                        {t.transaction_date
                          ? new Date(
                              t.transaction_date
                            ).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>{t.bank_account?.name || "-"}</td>
                      <td>{t.bank_account?.bank_name || "-"}</td>
                      <td>{t.bank_account?.account_number || "-"}</td>
                      <td>
                        {t.payment
                          ? `#${t.payment.id} (${t.payment.method})`
                          : "-"}
                      </td>
                      <td>{t.payment?.invoice?.number || "-"}</td>
                      <td>{t.payment?.invoice?.devis[0]?.project?.client?.name || "-"}</td>
                      <td>
                        <span
                          className={`badge ${
                            t.type === "credit"
                              ? "bg-success"
                              : t.type === "debit"
                              ? "bg-danger"
                              : "bg-secondary"
                          }`}
                        >
                          {t.type || "-"}
                        </span>
                      </td>
                      <td>{formatAmount(t.amount)} DH</td>
                      <td>
                        <div className="btn-group">
                          {/*<button
                            className="btn btn-sm btn-outline-primary"
                            title="Modifier"
                            onClick={() => handleEditClick(t)}
                          >
                            <i className="ik ik-edit"></i>
                          </button>*/}
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Supprimer"
                            onClick={() => handleTrashClick(t.id)}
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
                  <td colSpan="9" className="text-end">
                    Total Montant:
                  </td>
                  <td>{formatAmount(totals.Amount)} DH</td>
                  <td colSpan="3"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Pagination Backend */}
          <div className="d-flex justify-content-between align-items-center p-3 border-top flex-wrap gap-2">
            <div>
              <label className="me-2 mb-0">Afficher</label>
              <select
                className="form-select form-select-sm w-auto d-inline"
                value={pagination.per_page}
                onChange={(e) => handlePerPageChange(e.target.value)}
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
                <option value="all">Tous</option>
              </select>
              <span className="ms-3 text-muted">
                Total: {pagination.total} enregistrements
              </span>
            </div>

            {pagination.per_page !== "all" && (
              <Pagination
                currentPage={pagination.current_page}
                totalPages={pagination.last_page}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal
      {showModal && (
        <TransactionsProvider>
          <PaymentTransactionModal
            show={showModal}
            onClose={closeModal}
            isEditing={isEditing}
            selectedTransation={editingItem}
            payment={editingItem?.payment || null}
            onSaved={(msg) => {
              fetchTransactions({
                page: pagination.current_page,
                search,
                perPage: pagination.per_page,
              });
              setMessage({ success: msg, error: null });
              setEditingItem(null);
              setIsEditing(false);
            }}
          />
        </TransactionsProvider>
      )} */}
    </>
  );
}
