//ProjectTask.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useProjectDashboard } from "../../context/ProjectDashboarContext";
import { exportTasksListPdf } from "../../print/exportTasksListPdf";
import AddTaskModal from "../projects/tasks/AddTaskModal";
import { useTasks } from "../../context/TasksContext";
import Swal from "sweetalert2";

export default function ProjectTask({ onStatsChange ,selectedProject}) {
  /* context */
  const {
    projectTasks,
    loading,
    deleteProjectTask,
    pagination,
    fetchProjectTasks,
  } = useProjectDashboard();
  const { deleteProjectTaskVehicle, } = useTasks();

  /*  */
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [message, setMessage] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);

  // --------- Search & PDF orientation ---------
  const [search, setSearch] = useState("");
  const [pdfOrientation, setPdfOrientation] = useState("portrait");


  // ✅ Vérifier si le backend a renvoyé uniquement le projet sans tâches
    const isProjectOnly =
    Array.isArray(projectTasks) &&
    projectTasks.length === 1 &&
    projectTasks[0]?.project &&
    !projectTasks[0]?.id; // لا توجد id يعني ليست مهمة حقيقية
  // --------- Stats ---------
  const stats = useMemo(() => {
    const safeTasks = Array.isArray(projectTasks) ? projectTasks : [];

    const totalCost = safeTasks.reduce(
        (sum, e) => sum + (+e.total_cost || 0),
        0
    );
    const totalTasks = safeTasks.length;

    const totalsByTechnician = safeTasks.reduce((acc, e) => {
        const tech = e.technician?.name || "Non assigné";
        acc[tech] = (acc[tech] || 0) + (+e.total_cost || 0);
        return acc;
    }, {});

    const totalHours = safeTasks.reduce(
        (sum, e) => sum + (+e.hours_worked || 0),
        0
    );

    const hoursByTechnician = safeTasks.reduce((acc, e) => {
        const tech = e.technician?.name || "Non assigné";
        acc[tech] = (acc[tech] || 0) + (+e.hours_worked || 0);
        return acc;
    }, {});

    return {
        totalCost,
        totalTasks,
        totalsByTechnician,
        totalHours,
        hoursByTechnician,
    };
    }, [projectTasks]);

  // --------- Fetch tasks with debounce ---------
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProjectTasks({ page: 1, search });
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search]);

  // --------- Send stats to parent ---------
  useEffect(() => {
    if (onStatsChange) {
      onStatsChange(stats);
    }
  }, [stats]);
  // --------- selected Project ---------
    useEffect(() => {
    if (projectTasks?.length > 0 && selectedProject) {
        selectedProject(projectTasks[0].project);
    }
    }, [projectTasks, selectedProject]);
  // --------- Pagination ---------
  const handlePageChange = useCallback(
    (newPage) => {
      if (newPage >= 1 && newPage <= pagination.last_page) {
        fetchProjectTasks({ page: newPage, search });
      }
    },
    [fetchProjectTasks, pagination.last_page, search]
  );
  /** ---------------- Edit Task ---------------- */
    const [editingTask, setEditingTask] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((task) => {
        setEditingTask(task);
        //setSelectedProject(task.project || null);
        setIsEditing(true);
        setShowAddModal(true);
    }, []);
  // --------- Delete ---------
  const handleDeleteClick = useCallback((id) => {
    setTaskId(id);
    setShowModal(true);
  }, []);

  const confirmDelete = async () => {
    try {
      const { message } = await deleteProjectTask(taskId);
      setSuccessMessage(message);
      fetchProjectTasks();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Erreur inconnue");
    } finally {
      setShowModal(false);
      setTaskId(null);
    }
  };
      /** ---------------- Delete Task Vehicle ---------------- */
    const handleDeleteTaskVehicle = async (taskVehicleId) => {
        const result = await Swal.fire({
            title: "Êtes-vous sûr ?",
            text: "Supprimer ce véhicule de la tâche ?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Oui, supprimer",
            cancelButtonText: "Annuler",
        });

        if (!result.isConfirmed) return;

        try {
            const response = await deleteProjectTaskVehicle(taskVehicleId);
            await Swal.fire("Supprimé", "Véhicule supprimé avec succès.", "success");

            fetchProjectTasks();
        } catch (error) {
            Swal.fire(
            "Erreur",
            error.response?.data?.message || "Erreur lors de la suppression",
            "error"
            );
        }
    };
    /** ---------------- PDF Export ---------------- */
      const handleDownloadPdf = useCallback(() => {
        const columns = [
          "#",
          "Date",
          "Project",
          "Technicien",
          "Véhicules",
          "Description",
          "Heures travaillées",
          "Taux",
          "Coût Total",
        ];
        const rows = projectTasks.map((t, i) => [
            i + 1,
            new Date(t.task_date).toLocaleDateString(),
            t.project?.name || "-",
            t.technician?.name || "-",
            t.task_vehicles.map(tv => tv.vehicle?.name).join(", ") || "-",
            t.description || "-",
            t.hours_worked || "0",
            t.hourly_rate || "0",
            parseFloat(t.total_cost || 0).toFixed(2),
        ]);
        exportTasksListPdf("Liste des Tâches", columns, rows, {
          orientation: pdfOrientation,
          stats,
        });
      }, [projectTasks, pdfOrientation, stats]);
/** ---------------- Render ---------------- */
  return (
    <>
      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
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
      {/* 🔎 Barre d'outils */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3 gap-2">
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 130 }}
            value={pdfOrientation}
            onChange={(e) => setPdfOrientation(e.target.value)}
          >
            <option value="portrait">📄 Portrait</option>
            <option value="landscape">🖼️ Paysage</option>
          </select>
          <button
              className="btn btn-outline-primary btn-sm"
              onClick={handleDownloadPdf}
          >
            <i className="ik ik-printer"></i> Imprimer
          </button>
        </div>

        <div className="d-flex align-items-center gap-2">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 220 }}
            placeholder="🔍 Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowAddModal(true)}
          >
            <i className="ik ik-plus"></i> Ajouter Tâche
          </button>
        </div>
      </div>
      {/* 📋 Tableau des tâches */}
      <div className="table-responsive">
        <table className="table table-striped align-middle text-center">
          <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Technicien</th>
              <th>Véhicules</th>
              <th>Description</th>
              <th>Heures</th>
              <th>Taux</th>
              <th>Total (DH)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9">Chargement...</td>
              </tr>
            ) : isProjectOnly ? (
            <tr>
                <td colSpan="9" className="text-muted">
                Aucune tâche trouvée pour ce projet.
                <br />
                <strong>Projet :</strong> {projectTasks[0].project.name}
                </td>
            </tr>
            ) : Array.isArray(projectTasks) && projectTasks.length ? (
              projectTasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.task_date}</td>
                  <td>{t.technician?.name}</td>
                  <td>
                        {t.task_vehicles.length > 0 ? (
                            <ul className="list-unstyled mb-0">
                            {t.task_vehicles.map((tv) => (
                                <li
                                key={tv.id}
                                className="d-flex align-items-center justify-content-between border rounded px-2 py-1 mb-1 bg-light"
                                >
                                <span className="text-dark small">{tv.vehicle?.name || "—"}</span>
                                <button
                                    className="btn btn-sm btn-link text-danger p-0 ms-2"
                                    title="Supprimer le véhicule"
                                    onClick={() => handleDeleteTaskVehicle(tv.id)}
                                >
                                    <i className="ik ik-trash-2"></i>
                                </button>
                                </li>
                            ))}
                            </ul>
                        ) : (
                            <span className="text-muted">—</span>
                        )}
                  </td>
                  <td>{t.description}</td>
                  <td>{t.hours_worked}</td>
                  <td>{t.hourly_rate}</td>
                  <td>{t.total_cost}</td>
                  <td>
                    <button
                        className="btn btn-sm btn-outline-success me-2"
                        title="Modifier"
                        onClick={() => handleEditClick(t)}
                    >
                      <i className="ik ik-edit"></i>
                    </button>
                    <button
                        className="btn btn-sm btn-outline-danger"
                        title="Supprimer"
                        onClick={() => handleDeleteClick(t.id)}
                    >
                      <i className="ik ik-trash-2"></i>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-muted">
                  Aucune tâche trouvée
                </td>
              </tr>
            )}
          </tbody>
          <tfoot className="bg-light fw-bold">
            <tr>
              <td colSpan="5" className="text-end">
                Total :
              </td>
              <td>{stats.totalHours.toLocaleString()}</td>
              <td></td>
              <td className="text-primary text-end">{stats.totalCost.toLocaleString()}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
          <span>
            Page {pagination.current_page} sur {pagination.last_page} —{" "}
            <strong>{pagination.total}</strong> Tâches
          </span>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="perPage" className="mb-0 fw-bold">
              Afficher :
            </label>
            <select
              id="perPage"
              className="form-select form-select-sm"
              style={{ width: "80px" }}
              value={pagination.per_page}
              onChange={(e) =>
                fetchProjectTasks({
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
              disabled={pagination.current_page === pagination.last_page}
              onClick={() => handlePageChange(pagination.current_page + 1)}
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      {showModal && (
        <div className="modal show d-block" role="dialog">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5>Confirmation</h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                Voulez-vous supprimer cette tâche ?
              </div>
              <div className="modal-footer">
                <button onClick={confirmDelete} className="btn btn-danger">
                  Oui
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modals */}
            <AddTaskModal
              show={showAddModal}
              onClose={() => {
                  setShowAddModal(false);
                  setEditingTask(null);
                  setIsEditing(false);
              }}
              project={projectTasks[0]?.project}
              task={editingTask}
              isEditing={isEditing}
              onAdded={(msg) => {
                  fetchProjectTasks();
                  setMessage({ type: "success", text: msg });
                  setEditingTask(null);
                  setIsEditing(false);
              }}
            />
    </>
  );
}
