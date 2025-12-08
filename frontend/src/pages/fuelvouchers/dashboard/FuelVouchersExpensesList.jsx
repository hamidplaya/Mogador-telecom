//FuelVouchersExpensesList.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useFuelVouchersExpenses } from "../../../context/FuelVouchersExpensesContext";
import SelectProjectsUsedByVehicleModal from "./SelectProjectsUsedByVehicleModal";
import FuelVoucherExpenseModal from "./FuelVoucherExpenseModal";

export default function FuelVouchersExpensesList({ selectedFuelVouchersExpenses }) {
  const {
    fuelVouchersExpenses,
    fetchFuelVouchersExpenses,
    deleteFuelVouchersExpense,
    fuelVoucher,
    loading,
  } = useFuelVouchersExpenses();

  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [messages, setMessages] = useState({ success: null, error: null });

  /** ---------- Modal Add/Edit unified ---------- */
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" | "edit"
  const [editingExpense, setEditingExpense] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const openAddFlow = () => {
    setSelectedProject(null);
    setModalMode("add");
    setShowSelectProjectModal(true);
  };

  const handleEditClick = useCallback((expense) => {
    setEditingExpense(expense);
    setSelectedProject(expense.project || null);
    setModalMode("edit");
    setShowExpenseModal(true);
  }, []);

  /** ---------- Delete handling ---------- */
  const handleTrashClick = useCallback((id) => {
    setDeleteModal({ show: true, id });
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      const { message, errors } = await deleteFuelVouchersExpense(deleteModal.id);
      if (errors) throw new Error(errors);
      if (message) {
        await fetchFuelVouchersExpenses();
        setMessages({ success: message, error: null });
      }
    } catch (e) {
      setMessages({
        success: null,
        error: e.message || "Erreur lors de la suppression.",
      });
    } finally {
      setDeleteModal({ show: false, id: null });
    }
  }, [deleteModal.id, deleteFuelVouchersExpense, fetchFuelVouchersExpenses]);

  const cancelDelete = useCallback(() => {
    setDeleteModal({ show: false, id: null });
  }, []);

  /** ---------- auto-hide messages ---------- */
  useEffect(() => {
    if (messages.success || messages.error) {
      const t = setTimeout(() => {
        setMessages({ success: null, error: null });
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [messages.success, messages.error]);

  /** ---------- Pagination ---------- */
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const totalPages = Math.max(
    1,
    Math.ceil((fuelVouchersExpenses?.length || 0) / itemsPerPage)
  );

  const paginatedDetails = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return (fuelVouchersExpenses || []).slice(start, start + itemsPerPage);
  }, [page, itemsPerPage, fuelVouchersExpenses]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [totalPages, page]);

  // selected fuelVoucher expenses to parent
  useEffect(() => {
    if (fuelVoucher && selectedFuelVouchersExpenses) {
      selectedFuelVouchersExpenses(fuelVoucher);
    }
  }, [fuelVoucher, selectedFuelVouchersExpenses]);

  /* --------------------------------------------
   *   (TOTAL)
   --------------------------------------------*/
  const totals = useMemo(() => {
    const Amount = (fuelVouchersExpenses || []).reduce(
      (sum, p) => sum + parseFloat(p.amount || 0),
      0
    );
    return {
      Amount,
      VoucherTotal: parseFloat(fuelVoucher?.total_amount || 0),
      Remaining: parseFloat(fuelVoucher?.total_amount || 0) - Amount,
    };
  }, [fuelVouchersExpenses, fuelVoucher]);

  /** ---------- render ---------- */
  return (
    <>
      <div className="card shadow-sm border-0 rounded-4">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h5 className="fw-bold mb-0 text-primary">🧾 Détail de Bons de carburant</h5>
          <div className="d-flex gap-2">
            <button
              onClick={openAddFlow}
              className="btn btn-outline-primary btn-sm"
            >
              <i className="ik ik-plus"></i> Ajouter Dépense
            </button>
            <button className="btn btn-primary btn-sm">
              <i className="ik ik-printer me-1"></i> Imprimer
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="card-body">
          {/* Messages */}
          {messages.error && (
            <div className="alert alert-danger alert-dismissible fade show small">
              {messages.error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessages({ ...messages, error: null })}
              ></button>
            </div>
          )}
          {messages.success && (
            <div className="alert alert-success small mb-3">
              {messages.success}
            </div>
          )}

          {/* Table */}
          <div className="table-responsive border rounded-3">
            <table className="table table-hover mb-0 align-middle">
              <thead className="bg-light text-secondary">
                <tr>
                  <th>#</th>
                  <th>Projet</th>
                  <th>Client</th>
                  <th>Type</th>
                  <th>Titre / Description</th>
                  <th className="text-end">Montant (DH)</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <div className="spinner-border text-primary" />
                    </td>
                  </tr>
                ) : paginatedDetails.length ? (
                  paginatedDetails.map((c, i) => (
                    <tr key={c.id || i}>
                      <td>{(page - 1) * itemsPerPage + i + 1}</td>
                      <td>
                        <div className="fw-semibold">
                          {c.project?.name || c.project?.code || "-"}
                        </div>
                        {c.project?.code && (
                          <small className="text-muted">#{c.project.code}</small>
                        )}
                      </td>
                      <td>{c.project?.client?.name || c.project?.client || "-"}</td>
                      <td>
                        <span>{c.type}</span>
                      </td>
                      <td>
                        <div className="fw-semibold">{c.title || "—"}</div>
                        {c.description && (
                          <small
                            className="text-muted d-block text-truncate"
                            style={{ maxWidth: 260 }}
                          >
                            {c.description}
                          </small>
                        )}
                      </td>
                      <td className="text-end fw-bold">
                        {parseFloat(c.amount || 0).toFixed(2)} DH
                      </td>
                      <td>{c.expense_date}</td>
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
                    <td colSpan="8" className="text-center text-muted py-4">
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
                  Page <strong>{page}</strong> sur <strong>{totalPages}</strong> —{" "}
                  {fuelVouchersExpenses.length} articles
                </span>

                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="perPage" className="fw-semibold mb-0">
                    Afficher :
                  </label>
                  <select
                    id="perPage"
                    className="form-select form-select-sm"
                    style={{ width: "100px" }}
                    value={itemsPerPage}
                    onChange={(e) => {
                      const v = Number(e.target.value) || 1;
                      setItemsPerPage(v);
                      setPage(1);
                    }}
                  >
                    {[2, 5, 10, 25, 50].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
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
                <span className="fw-bold">
                  {page} / {totalPages}
                </span>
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

          {/* Totals */}
          <div className="mt-3 d-flex justify-content-end">
            <table className="table table-sm w-auto text-end mb-0">
              <tbody>
                <tr>
                  <td>
                    <strong>Montant Bon:</strong>
                  </td>
                  <td>{totals.VoucherTotal.toFixed(2)} DH</td>
                </tr>
                <tr>
                  <td>
                    <strong>Total Dépenses:</strong>
                  </td>
                  <td>{totals.Amount.toFixed(2)} DH</td>
                </tr>
                <tr>
                  <td>
                    <strong>Restant:</strong>
                  </td>
                  <td>{totals.Remaining.toFixed(2)} DH</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Modal */}
        {deleteModal.show && (
          <ConfirmModal
            title="Confirmation"
            message="Êtes-vous sûr de vouloir supprimer cet article ?"
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
          />
        )}

        {/* Select project then open Add modal */}
        {showSelectProjectModal && (
          <SelectProjectsUsedByVehicleModal
            show={showSelectProjectModal}
            fuelVoucher={fuelVoucher}
            onClose={() => setShowSelectProjectModal(false)}
            onSelect={(p) => {
              setSelectedProject(p);
              setShowSelectProjectModal(false);
              setModalMode("add");
              setEditingExpense(null);
              setShowExpenseModal(true);
            }}
          />
        )}

        {/* Unified Add/Edit Modal */}
        {showExpenseModal && fuelVoucher && (
          <FuelVoucherExpenseModal
            show={showExpenseModal}
            onClose={() => setShowExpenseModal(false)}
            mode={modalMode}
            fuelVoucher={fuelVoucher}
            initialExpense={editingExpense}
            selectedProject={selectedProject}
            onSaved={(msg) => {
              setMessages({ success: msg, error: null });
            }}
          />
        )}
      </div>

      {/* Custom styles */}
      <style jsx="true">{`
        .table-hover tbody tr:hover {
          background-color: #f8f9fa;
        }
        .badge {
          font-size: 0.8rem;
        }
      `}</style>
    </>
  );
}
