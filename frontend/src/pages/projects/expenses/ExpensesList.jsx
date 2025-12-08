//ExpensesList.jsx
import { Link } from "react-router-dom";
import { useExpenses } from "../../../context/ExpensesContext";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Route_Projectdashboard } from "../../../router";
import { exportExpensesListPdf } from "../../../print/exportExpensesListPdf";
import ExpensesWidget from "./ExpensesWidget";
import AddExpenseModal from "./AddExpenseModal";
import SelectProjectModal from "../SelectProjectModal";

export default function ExpensesList() {
  const {
    expenses,
    pagination,
    search,
    setSearch,
    fetchExpenses,
    loading,
    deleteExpense,
  } = useExpenses();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [expenseIdToDelete, setExpenseIdToDelete] = useState(null);
  const [pdfOrientation, setPdfOrientation] = useState("portrait");
  const [message, setMessage] = useState(null);

  const path_Projectdashboard = Route_Projectdashboard;


  /** ---------------- Search with Debounce ---------------- */
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            fetchExpenses({ page: 1, search });
        }, 400);
        return () => clearTimeout(delayDebounce);
    }, [search]);

  /** ---------------- Edit Expense ---------------- */
    const [editingExpense, setEditingExpense] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((expense) => {
        setEditingExpense(expense);
        setSelectedProject(expense.project || null);
        setIsEditing(true);
        setShowAddModal(true);
    }, []);


  /** ---------------- Stats ---------------- */
  const stats = useMemo(() => {
    const total = expenses.reduce((sum, e) => sum + +e.amount || 0, 0);
    const count = expenses.length;
    const byType = expenses.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + +e.amount || 0;
      return acc;
    }, {});
    return { total, count, byType };
  }, [expenses]);

  /** ---------------- Totals ---------------- */
  const totals = useMemo(() => ({
    totalAmout: expenses.reduce((sum, e) => sum + +e.amount || 0, 0),
  }), [expenses]);

  /** ---------------- Delete Expense ---------------- */
  const handleTrashClick = useCallback((id) => {
    setExpenseIdToDelete(id);
    setShowModal(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      const { message: msg, errors } = await deleteExpense(expenseIdToDelete);
      if (errors) setMessage({ type: "warning", text: errors });
      else setMessage({ type: "success", text: msg });
      fetchExpenses();
    } catch (error) {
      setMessage({
        type: "warning",
        text: error.response?.data?.message || "Erreur inconnue",
      });
    } finally {
      setShowModal(false);
      setExpenseIdToDelete(null);
    }
  }, [expenseIdToDelete, deleteExpense, fetchExpenses]);

  /** ---------------- PDF Export ---------------- */
  const handleDownloadPdf = useCallback(() => {
    const columns = [
      "#",
      "Date",
      "Type",
      "Titre",
      "Description",
      "Projet",
      "Client",
      "Montant",
    ];
    const rows = expenses.map((ex, i) => [
      i + 1,
      new Date(ex.expense_date).toLocaleDateString(),
      ex.type,
      ex.title,
      ex.description,
      ex.project?.name || "-",
      ex.project?.client?.name || "-",
      parseFloat(ex.amount || 0).toFixed(2),
    ]);
    exportExpensesListPdf("Liste des Dépenses", columns, rows, {
      orientation: pdfOrientation,
      totals,
    });
  }, [expenses, pdfOrientation, totals]);

  /** ---------------- Pagination ---------------- */
  const handlePageChange = useCallback(
  (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      fetchExpenses({ page: newPage, search });
    }
  },
  [fetchExpenses, pagination.last_page, search]
);


/** ---------------- Render ---------------- */
  return (
    <>
      <ExpensesWidget stats={stats} loading={loading} />
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4>Liste des Dépenses</h4>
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
                <button
                  onClick={handleDownloadPdf}
                  className="btn btn-outline-primary"
                >
                  <i className="ik ik-printer"></i> Imprimer
                </button>
              </>
            )}
            <input
              type="text"
              className="form-control"
              style={{ width: "220px" }}
              placeholder="🔍 Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              className="btn btn-primary"
              onClick={() => setShowSelectProjectModal(true)}
            >
              <i className="ik ik-plus"></i> Ajouter Dépense
            </button>
          </div>
        </div>

        <div className="card-body">
          {message && (
            <div
              className={`alert alert-${
                message.type === "success" ? "success" : "warning"
              } alert-dismissible fade show m-3`}
            >
              {message.text}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessage(null)}
              ></button>
            </div>
          )}

          {loading ? (
            <p className="text-center">⏳ Chargement...</p>
          ) : expenses.length ? (
            <>
              <table className="table table-striped table-hover align-middle shadow-sm border rounded-3">
  <thead className="bg-gradient text-white" style={{ backgroundColor: "#00695c" }}>
    <tr>
      <th>#</th>
      <th>Date</th>
      <th>Le prêteur</th>
      <th>Type</th>
      <th>Title</th>
      <th>Description</th>
      <th>Projet</th>
      <th>Client</th>
      <th>Montant</th>
      <th className="text-center">Actions</th>
    </tr>
  </thead>
  <tbody>
    {expenses.map((ex, i) => (
      <tr key={ex.id} className="align-middle">
        <td className="fw-semibold text-secondary">
          {(pagination.current_page - 1) * pagination.per_page + i + 1}
        </td>

        <td>
          <span className="badge bg-light text-dark border">
            {new Date(ex.expense_date).toLocaleDateString()}
          </span>
        </td>
        <td>
            {ex.advance ? (
                <span className="badge bg-info text-dark">
                #{ex.advance.id} – {ex.advance.technician?.name}
                </span>
            ) : (
                <span className="text-muted">—</span>
            )}
        </td>
        <td>
          <span
            className={`badge ${
              ex.type === "achat"
                ? "bg-success"
                : ex.type === "salaire"
                ? "bg-primary"
                : "bg-secondary"
            }`}
          >
            {ex.type.toUpperCase()}
          </span>
        </td>

        <td className="fw-bold text-dark">{ex.title}</td>
        <td className="text-muted small">{ex.description || "—"}</td>

        <td>
          {ex.project?.name ? (
            <Link
              to={path_Projectdashboard.replace(":projectId", ex.project.id)}
              className="btn btn-sm btn-outline-success rounded-pill px-3 py-1"
            >
              <i className="ik ik-folder text-success me-1"></i>
              {ex.project.name}
            </Link>
          ) : (
            <span className="text-muted">—</span>
          )}
        </td>

        <td>{ex.project?.client?.name || "—"}</td>

        <td className="fw-semibold text-end text-primary">
          {parseFloat(ex.amount).toLocaleString()} <small>DH</small>
        </td>

        <td className="text-center">
          <div className="btn-group" role="group">
            <button
              className="btn btn-sm btn-outline-warning"
              title="Modifier"
              onClick={() => handleEditClick(ex)}
            >
              <i className="ik ik-edit"></i>
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              title="Supprimer"
              onClick={() => handleTrashClick(ex.id)}
            >
              <i className="ik ik-trash-2"></i>
            </button>
          </div>
        </td>
      </tr>
    ))}
  </tbody>

  <tfoot className="bg-light fw-bold">
    <tr>
      <td colSpan="7" className="text-end">
        Total :
      </td>
      <td className="text-primary text-end">
        {totals.totalAmout.toLocaleString()} DH
      </td>
      <td></td>
    </tr>
  </tfoot>
</table>

              {/* Pagination */}
              <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                <span>
                  Page {pagination.current_page} sur {pagination.last_page} —{" "}
                  <strong>{pagination.total}</strong> Dépenses
                </span>
                {/* 🟢 اختيار عدد العناصر في الصفحة */}
                <div className="d-flex align-items-center gap-2">
                    <label htmlFor="perPage" className="mb-0 fw-bold">Afficher :</label>
                    <select
                        id="perPage"
                        className="form-select form-select-sm"
                        style={{ width: "80px" }}
                        value={pagination.per_page}
                        onChange={(e) =>
                            fetchExpenses({
                                page: 1,
                                perPage: Number(e.target.value),
                                search,
                            })
                        }
                    >
                    {[2, 10, 25, 50, 100].map((size) => (
                        <option key={size} value={size}>
                        {size}
                        </option>
                    ))}
                    </select>
                </div>
                <div className="btn-group">
                  <button
                    className="btn btn-outline-secondary"
                    disabled={pagination.current_page === 1}
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                  >
                    ←
                  </button>

                  {Array.from({ length: pagination.last_page }, (_, i) => (
                    <button
                      key={i}
                      className={`btn ${
                        pagination.current_page === i + 1
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    className="btn btn-outline-secondary"
                    disabled={
                      pagination.current_page === pagination.last_page
                    }
                     onClick={() => handlePageChange(pagination.current_page + 1)}
                  >
                    →
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-muted">Aucune dépense trouvée.</p>
          )}
        </div>
      </div>

      {/* Modal Suppression */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmation</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                Êtes-vous sûr de vouloir supprimer cette dépense ?
              </div>
              <div className="modal-footer">
                <button className="btn btn-danger" onClick={confirmDelete}>
                  Oui
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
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
            fetchExpenses();
            setMessage({ type: "success", text: mes })
            setEditingExpense(null);
            setIsEditing(false);
        }}
      />
      <SelectProjectModal
        show={showSelectProjectModal}
        onClose={() => setShowSelectProjectModal(false)}
        onSelect={(p) => {
          setSelectedProject(p);
          setShowSelectProjectModal(false);
          setShowAddModal(true);
        }}
      />
    </>
  );
}
