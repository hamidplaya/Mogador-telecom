//TasksList.jsx
import { Link } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Route_Projectdashboard } from "../../../router";
import SelectProjectModal from "../SelectProjectModal";
import { useTasks } from "../../../context/TasksContext";
import TasksWidget from "./TasksWidget";
import AddTaskModal from "./AddTaskModal";
import { exportTasksListPdf } from "../../../print/exportTasksListPdf";
import Swal from "sweetalert2";

export default function TasksList() {
  const {
    tasks,
    pagination,
    /*search,
    setSearch,*/
    fetchTasks,
    loading,
    deleteTask,
    deleteProjectTaskVehicle,
  } = useTasks();

  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState(null);
  const [pdfOrientation, setPdfOrientation] = useState("portrait");
  const [message, setMessage] = useState(null);

  const path_Projectdashboard = Route_Projectdashboard;


  /** ---------------- Search with Debounce ---------------- */
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            fetchTasks({ page: 1, search });
        }, 400);
        return () => clearTimeout(delayDebounce);
    }, [search]);

  /** ---------------- Edit Task ---------------- */
    const [editingTask, setEditingTask] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((task) => {
        setEditingTask(task);
        setSelectedProject(task.project || null);
        setIsEditing(true);
        setShowAddModal(true);
    }, []);


  /** ---------------- Stats ---------------- */
    const stats = useMemo(() => {
        const totalCost = tasks.reduce((sum, e) => sum + (+e.total_cost || 0), 0);
        const totalTasks = tasks.length;

        // إجمالي الساعات لكل التقني
        const totalsByTechnician = tasks.reduce((acc, e) => {
            const tech = e.technician?.name || "Non assigné";
            acc[tech] = (acc[tech] || 0) + (+e.total_cost || 0);
            return acc;
        }, {});

        // إجمالي الساعات الكلية
        const totalHours = tasks.reduce((sum, e) => sum + (+e.hours_worked || 0), 0);

        // الساعات لكل تقني
        const hoursByTechnician = tasks.reduce((acc, e) => {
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
    }, [tasks]);

  /** ---------------- Delete Task ---------------- */
  const handleTrashClick = useCallback((id) => {
    setTaskIdToDelete(id);
    setShowModal(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      const { message: msg, errors } = await deleteTask(taskIdToDelete);
      if (errors) setMessage({ type: "warning", text: errors });
      else setMessage({ type: "success", text: msg });
      fetchTasks();
    } catch (error) {
      setMessage({
        type: "warning",
        text: error.response?.data?.message || "Erreur inconnue",
      });
    } finally {
      setShowModal(false);
      setTaskIdToDelete(null);
    }
  }, [taskIdToDelete, deleteTask, fetchTasks]);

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
    const rows = tasks.map((t, i) => [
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
  }, [tasks, pdfOrientation, stats]);

  /** ---------------- Pagination ---------------- */
  const handlePageChange = useCallback(
  (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      fetchTasks({ page: newPage, search });
    }
  },
  [fetchTasks, pagination.last_page, search]
);
    /** ---------------- Delete Task Vehicle ---------------- */
/*const handleDeleteTaskVehicle = async (taskVehicleId) => {
  if (!window.confirm("Supprimer ce véhicule de la tâche ?")) return;

  try {
    const response = await deleteProjectTaskVehicle(taskVehicleId);
    setMessage({ type: "success", text: response.message || "Véhicule supprimé" });
    fetchTasks(); // تحديث القائمة بعد الحذف
  } catch (error) {
    setMessage({
      type: "warning",
      text: error.response?.data?.message || "Erreur lors de la suppression",
    });
  }
};*/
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

            fetchTasks();
        } catch (error) {
            Swal.fire(
            "Erreur",
            error.response?.data?.message || "Erreur lors de la suppression",
            "error"
            );
        }
    };

/** ---------------- Render ---------------- */
  return (
    <>
      {<TasksWidget stats={stats} loading={loading} />}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4>Liste des Tâches</h4>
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
              <i className="ik ik-plus"></i> Ajouter une Tâche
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
          ) : tasks.length ? (
            <>
               <table className="table table-striped table-hover align-middle shadow-sm border rounded-3">
                    <thead className="bg-gradient text-white" style={{ backgroundColor: "#00695c" }}>
                        <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Project</th>
                        <th>Technicien</th>
                        <th>Véhicules</th>
                        <th>Description</th>
                        <th>Heures travaillées</th>
                        <th>Taux (DH)</th>
                        <th>Coût Total</th>
                        <th className="text-center">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.map((t, i) => (
                        <tr key={t.id}>
                            <td>{(pagination.current_page - 1) * pagination.per_page + i + 1}</td>
                            <td>
                            <span className="badge bg-light text-dark border">
                                {new Date(t.task_date).toLocaleDateString()}
                            </span>
                            </td>
                            <td>
                            {t.project?.name ? (
                                <Link
                                    to={path_Projectdashboard.replace(":projectId", t.project.id)}
                                    className="btn btn-sm btn-outline-success rounded-pill px-3 py-1"
                                    >
                                    <i className="ik ik-folder text-success me-1"></i>
                                    {t.project.name}
                                </Link>
                            ) : (
                                <span className="text-muted">—</span>
                            )}
                            </td>
                            <td>{t.technician?.name || "—"}</td>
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
                            <td className="text-dark">{t.description || "—"}</td>
                            <td>{t.hours_worked || 0}</td>
                            <td>{t.hourly_rate || 0}</td>
                            <td className="fw-semibold text-end text-primary">
                            {parseFloat(t.total_cost).toLocaleString()} <small>DH</small>
                            </td>
                            <td className="text-center">
                            <div className="btn-group">
                                <button
                                className="btn btn-sm btn-outline-warning"
                                title="Modifier"
                                onClick={() => handleEditClick(t)}
                                >
                                <i className="ik ik-edit"></i>
                                </button>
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
                        ))}
                    </tbody>

                    <tfoot className="bg-light fw-bold">
                        <tr>
                        <td colSpan="6" className="text-end">Total :</td>
                        <td>
                            {stats.totalHours.toLocaleString()} DH
                        </td>
                        <td></td>
                        <td className="text-primary text-end">
                            {stats.totalCost.toLocaleString()} DH
                        </td>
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
                {/* 🟢 اختيار عدد العناصر في الصفحة */}
                <div className="d-flex align-items-center gap-2">
                    <label htmlFor="perPage" className="mb-0 fw-bold">Afficher :</label>
                    <select
                        id="perPage"
                        className="form-select form-select-sm"
                        style={{ width: "80px" }}
                        value={pagination.per_page}
                        onChange={(e) =>
                            fetchTasks({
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
            <p className="text-center text-muted">Aucune tâche trouvée.</p>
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
                 Êtes-vous sûr de vouloir supprimer cette tâche ?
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
      <AddTaskModal
        show={showAddModal}
        onClose={() => {
            setShowAddModal(false);
            setEditingTask(null);
            setIsEditing(false);
        }}
        project={selectedProject}
        task={editingTask}
        isEditing={isEditing}
        onAdded={(msg) => {
            fetchTasks();
            setMessage({ type: "success", text: msg });
            setEditingTask(null);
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
