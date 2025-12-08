//AdvanceExpensesList.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAdvanceExpenses } from "../../../context/AdvanceExpensesContext";
import AddExpenseModal from "../../projects/expenses/AddExpenseModal";
import SelectProjectModal from "../../projects/SelectProjectModal";
import { ExpensesProvider } from "../../../context/ExpensesContext";
import AdvanceExpensesWidgets from "./AdvanceExpensesWidgets";

export default function AdvanceExpensesList({selectedAdvance}) {
  const { advanceExpenses, fetchAdvanceExpenses, deleteAdvanceExpense, advance, loading } = useAdvanceExpenses();
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [messages, setMessages] = useState({ success: null, error: null });

  /** ---------- ✅ modal ---------- */
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);


  /** ---------------- Edit Expense ---------------- */
    const [editingExpense, setEditingExpense] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((expense) => {
        setEditingExpense(expense);
        setSelectedProject(expense.project || null);
        setIsEditing(true);
        setShowAddModal(true);
    }, []);

  /** ---------- 🗑️ Delete handling ---------- */
  const handleTrashClick = useCallback((id) => {
    setDeleteModal({ show: true, id });
  }, []);

  const confirmDelete = useCallback(async () => {
    const { message, errors } = await deleteAdvanceExpense(deleteModal.id);
    if (errors) throw new Error(errors);
    if (message){
        fetchAdvanceExpenses();
        setMessages({ success: message, error: null });
    }
    setDeleteModal({ show: false, id: null });
    setTimeout(() => setMessages({ success: null, error: null }), 2500);
  }, [deleteModal.id, deleteAdvanceExpense]);

  const cancelDelete = useCallback(() => {
    setDeleteModal({ show: false, id: null });
  }, []);

  /** ---------- Pagination ---------- */
    // --- أعلى المكوّن: إضافة useState
    const [page, setPage] = useState(1);
    // اجعل itemsPerPage state قابل للتغيير
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // حساب إجمالي الصفحات بناءً على itemsPerPage
    const totalPages = Math.max(1, Math.ceil((advanceExpenses?.length || 0) / itemsPerPage));

    // paginatedDetails يعتمد على page و itemsPerPage و devisDetails
    const paginatedDetails = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return (advanceExpenses || []).slice(start, start + itemsPerPage);
    }, [page, itemsPerPage, advanceExpenses]);

    // إذا تغير totalPages (مثلاً بعد حذف أو تغيير itemsPerPage) تأكد أن page لا تتجاوز الحد
    useEffect(() => {
    if (page > totalPages) {
        setPage(totalPages);
    }
    }, [totalPages, page]);

// --------- selected devisDetails ---------
    useEffect(() => {
        if (advance && selectedAdvance) {
            selectedAdvance(advance);
        }
    }, [advance, selectedAdvance]);

  /* --------------------------------------------
   *   (TOTAL)
   -------------------------------------------- */
    const totals = useMemo(() => {
    // total Amount
    const Amount = advanceExpenses.reduce(
        (sum, p) => sum + parseFloat(p.amount || 0),
        0
    );
    return {
        AmountGiven: advance?.amount_given || 0,
        Amount,
        Remaining: advance?.remaining || 0,
    };
    }, [advanceExpenses, advance]);

  /** ---------- render ---------- */
  return <>
    {/* 🔹 afficher les widgets seulement si des Depenses existent */}
                                {advanceExpenses.length > 0 && <AdvanceExpensesWidgets totals={totals} loading={loading} />}
    <div className="card shadow-sm border-0 rounded-4">
      {/* ---------- Header ---------- */}
      <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="fw-bold mb-0 text-primary">🧾 Détail de l'avance</h5>
        <div className="d-flex gap-2">
          <button
            onClick={() => setShowSelectProjectModal(true)}
            className="btn btn-outline-primary btn-sm"
          >
            <i className="ik ik-plus"></i> Ajouter Dépense
          </button>
          <button
            //onClick={handleDownloadPdf}
            className="btn btn-primary btn-sm"
           >
            <i className="ik ik-printer me-1"></i> Imprimer
          </button>
        </div>
      </div>

      {/* ---------- Body ---------- */}
      <div className="card-body">
        {/* ✅ Messages */}
        {messages.error && (
          <div className="alert alert-danger alert-dismissible fade show small">
            {messages.error}
            <button type="button" className="btn-close" onClick={() => setMessages({ ...messages, error: null })}></button>
          </div>
        )}
        {messages.success && (
          <div className="alert alert-success small mb-3">{messages.success}</div>
        )}

        {/* ---------- Table ---------- */}
        <div className="table-responsive border rounded-3">
        {/**/}<table className="table table-hover mb-0 align-middle">
            <thead className="bg-light text-secondary">
            <tr>
                <th>#</th>
                <th>Projet</th>
                <th>Type</th>
                <th>Titre</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Utilisateur</th>
                <th>Action</th>
            </tr>
            </thead>
            <tbody>
            {loading ? (
                <tr>
                <td colSpan="6" className="text-center py-4">
                    <div className="spinner-border text-primary" />
                </td>
                </tr>
            ) : paginatedDetails.length ? (
                paginatedDetails.map((c, i) => (
                <tr key={c.id || i}>
                    <td>{i + 1}</td>
                    <td>{c.project?.name || "—"}</td>
                    <td>{c.type}</td>
                    <td>{c.title || "—"}</td>
                    <td>{c.amount} DH</td>
                    <td>{c.expense_date}</td>
                    <td>{c.creator?.name || "—"}</td>

                    <td>
                        <button
                            className="btn btn-sm text-success me-2"
                            onClick={() => handleEditClick(c)}
                            title="Modifier"
                        >
                            <i className="ik ik-edit"></i>
                        </button>

                        <button
                            className="btn btn-sm text-danger"
                            onClick={() => handleTrashClick(c.id)}
                            title="Supprimer"
                        >
                            <i className="ik ik-trash-2"></i>
                        </button>
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                    Aucun Dépense trouvé
                </td>
                </tr>
            )}
            </tbody>
        </table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-3 mt-3 flex-wrap">
            <span className="text-muted small">
                Page <strong>{page}</strong> sur <strong>{totalPages}</strong> — {advanceExpenses.length} articles
            </span>

            <div className="d-flex align-items-center gap-2">
                <label htmlFor="perPage" className="fw-semibold mb-0">Afficher :</label>
                <select
                    id="perPage"
                    className="form-select form-select-sm"
                    style={{ width: "100px" }}
                    value={itemsPerPage}
                    onChange={(e) => {
                        const v = Number(e.target.value) || 1;
                        setItemsPerPage(v);
                        setPage(1); // reset to first page to avoid out-of-range
                    }}
                >
                {[2, 5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>{size}</option>
                ))}
                </select>
            </div>

            <button
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
            >
                ←
            </button>
            <span className="fw-bold">{page} / {totalPages}</span>
            <button
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
            >
                →
            </button>
            </div>
        )}
        </div>

        {/* ---------- Totals ----------*/}
        <div className="mt-3 d-flex justify-content-end">
          <table className="table table-sm w-auto text-end">
            <tbody>
              <tr><td><strong>L'avance:</strong></td><td>{totals.AmountGiven} DH</td></tr>
              <tr><td><strong>Total Dépense:</strong></td><td>{totals.Amount} DH</td></tr>
              <tr><td><strong>Rest:</strong></td><td>{totals.Remaining} DH</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------- Delete Modal ---------- */}
      {deleteModal.show && (
        <ConfirmModal
          title="Confirmation"
          message="Êtes-vous sûr de vouloir supprimer cet article ?"
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
      <ExpensesProvider>
        {/* Modals */}
            {showAddModal && (
                    <AddExpenseModal
                        show={showAddModal}
                        onClose={() => {
                            setShowAddModal(false);
                            setEditingExpense(null);
                            setIsEditing(false);
                        }}
                        project={selectedProject}
                        expense={editingExpense}
                        isEditing={isEditing}
                        onAdded={(mes) => {
                            fetchAdvanceExpenses();
                            setMessages({ type: "success", text: mes })
                            setEditingExpense(null);
                            setIsEditing(false);
                        }}
                        advance_id={advance?.id}
                    />
            )}
            {showSelectProjectModal && (
                    <SelectProjectModal
                        show={showSelectProjectModal}
                        onClose={() => setShowSelectProjectModal(false)}
                        onSelect={(p) => {
                            setSelectedProject(p);
                            setShowSelectProjectModal(false);
                            setShowAddModal(true);
                        }}
                    />

            )}
        </ExpensesProvider>
    </div>
    {/* 🌈 Custom Styles */}
      <style jsx="true">{`
        .table-hover tbody tr:hover {
          background-color: #f8f9fa;
        }
        .badge {
          font-size: 0.8rem;
        }
      `}</style>
  </>
}

/* ✅ Generic confirmation modal */
function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header bg-light">
            <h5 className="modal-title text-danger">
              <i className="ik ik-alert-triangle me-2"></i> {title}
            </h5>
            <button type="button" className="btn-close" onClick={onCancel}></button>
          </div>
          <div className="modal-body">{message}</div>
          <div className="modal-footer">
            <button onClick={onConfirm} className="btn btn-danger">
              <i className="ik ik-trash me-1"></i> Supprimer
            </button>
            <button onClick={onCancel} className="btn btn-secondary">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  );
}
