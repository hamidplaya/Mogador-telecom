//TechnicienDashboardList.jsx
import { useCallback, useEffect, useState, useMemo } from "react";
import { useProjectDashboard } from "../../../context/ProjectDashboarContext";
import { useTechnicienDashboard } from "../../../context/TechnicienDashboardContext";
import TechnicienTaskAdd from "../TechnicienTaskAdd";
import TechnicienVehicles from "./TechnicienVehicles";
import { Link } from "react-router-dom";
import { Route_Vehicledashboard } from "../../../router";
import Swal from "sweetalert2";
import WidgetTechnicien from "./WidgetTechnicien";
import { useTasks } from "../../../context/TasksContext";

export default function TechnicienDashboardList({ onTechnicienLoaded }) {
  const { tchTasks, loading, refreshTasks, refreshStats } = useTechnicienDashboard();
  const {deleteProjectTaskVehicle} = useTasks();
  const { deleteProjectTask } = useProjectDashboard();

  const [taskToEdit, setTaskToEdit] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [filter, setFilter] = useState({ date: "", project: "" });

  const technicien = tchTasks?.technician;
  const tasks = useMemo(() => technicien?.tasks || [], [technicien]);
  const path_Vehicledashboard = Route_Vehicledashboard;

  /** ✅ Callback après chargement */
  useEffect(() => {
    if (!loading && technicien) {
      onTechnicienLoaded(technicien);
    }
  }, [loading, technicien, onTechnicienLoaded]);

  /** ✏️ Modifier une tâche */
   const [isEditing, setIsEditing] = useState(false);
  const handleEdit = useCallback((task) => {
    setIsEditing(true);
    setTaskToEdit(task);
    setShowTaskModal(true);
  }, []);

  /** 🗑️ Supprimer une tâche */
  const handleDelete = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Êtes-vous sûr ?",
        text: "Cette tâche sera supprimée définitivement.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
      });

      if (result.isConfirmed) {
        try {
          const { message, errors } = await deleteProjectTask(id);
          if (errors) {
            Swal.fire("Erreur", errors.message || "Échec de la suppression", "error");
          } else {
            Swal.fire("Supprimé !", message, "success");
            refreshTasks();
            refreshStats();
          }
        } catch (err) {
          Swal.fire("Erreur", err.response?.data?.message || "Erreur inattendue", "error");
        }
      }
    },
    [deleteProjectTask, refreshTasks, refreshStats]
  );

  /** ➕ Ajouter une tâche */
  const handleAddTaskClick = useCallback(() => {
    setTaskToEdit(null);
    setShowTaskModal(true);
  }, []);

  /** 📄 PDF */
  const handleDownloadPdf = useCallback(() => {
    Swal.fire({
      title: "📄 Bientôt disponible",
      text: "L'exportation PDF est en cours de développement.",
      icon: "info",
      confirmButtonText: "OK",
    });
  }, []);

  /** 🎯 Filtrage des tâches */
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchDate = filter.date ? task.task_date === filter.date : true;
      const matchProject = filter.project
        ? task.project?.name?.toLowerCase().includes(filter.project.toLowerCase())
        : true;
      return matchDate && matchProject;
    });
  }, [tasks, filter]);
  // 🧮 Widgets data
  const widgets = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayTasks = tasks.filter((t) => t.task_date === today);
    const totalHours = tasks.reduce((sum, t) => sum + (parseFloat(t.hours_worked) || 0), 0);
    const totalCost = tasks.reduce((sum, t) => sum + (parseFloat(t.total_cost) || 0), 0);
    const totalVehicles = new Set(
      tasks.flatMap((t) => t.task_vehicles?.map((tv) => tv.vehicle_id) || [])
    ).size;

    return {
      todayTasks: todayTasks.length,
      totalHours,
      totalCost,
      totalVehicles,
    };
  }, [tasks]);
   /** ---------------- Delete Task Vehicle ---------------- */
const handleDeleteTaskVehicle = async (taskVehicleId) => {
  const result = await Swal.fire({
    title: "Êtes-vous sûr ?",
    text: "Ce véhicule sera supprimé de la tâche.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Oui, supprimer",
    cancelButtonText: "Annuler",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await deleteProjectTaskVehicle(taskVehicleId);
    Swal.fire("Supprimé !", response.message, "success");
            refreshTasks();
            refreshStats();
  } catch (error) {
    Swal.fire("Erreur", error.response?.data?.message || "Erreur inattendue", "error");
  }
};
/** ---------------- Render ---------------- */
  return (
    <>
        {<WidgetTechnicien widgets={widgets} loading={loading}/>}
      <div className="col-md-12">
        <div className="card shadow-sm border-0">
          {/* ---------------- Header ---------------- */}
          <div className="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h4 className="m-0">
              <i className="ik ik-clipboard"></i> Tableau des tâches{" "}
              {technicien && <span className="text-primary ms-2">{technicien.name}</span>}
            </h4>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <input
                type="date"
                className="form-control form-control-sm"
                value={filter.date}
                onChange={(e) => setFilter((f) => ({ ...f, date: e.target.value }))}
              />
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="🔍 Rechercher par projet..."
                value={filter.project}
                onChange={(e) => setFilter((f) => ({ ...f, project: e.target.value }))}
              />
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setFilter({ date: "", project: "" })}
                title="Réinitialiser les filtres"
              >
                <i className="ik ik-refresh-ccw"></i>
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleAddTaskClick}>
                <i className="ik ik-plus"></i> Nouvelle tâche
              </button>
            </div>
          </div>

          {/* ---------------- Body ---------------- */}
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3 text-muted">Chargement des données...</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="ik ik-info f-32"></i>
                <p className="mt-3">Aucune tâche ne correspond à votre recherche.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>#</th>
                      <th>Date</th>
                      <th>Projet</th>
                      <th>Véhicules</th>
                      <th>Description</th>
                      <th>Heures</th>
                      <th>Taux horaire</th>
                      <th>Coût total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map((task) => (
                      <tr key={task.id}>
                        <td>{task.id}</td>
                        <td>{task.task_date}</td>
                        <td>{task.project?.name || "—"}</td>
                        <td>
                          {/*Array.isArray(task.task_vehicles) && task.task_vehicles.length > 0 ? (
                            task.task_vehicles.map((tv) => (
                              <Link
                                key={tv.vehicle?.id}
                                to={path_Vehicledashboard.replace(":vehicleId", tv.vehicle?.id)}
                                className="badge bg-light text-primary me-1"
                              >
                                {tv.vehicle?.name || "Sans nom"}
                              </Link>
                            ))

                          ) : (
                            "—"
                          )*/}
                          {Array.isArray(task.task_vehicles) && task.task_vehicles.length > 0 ? (
                                    <ul className="list-unstyled mb-0">
                                    {task.task_vehicles.map((tv) => (
                                        <li
                                        key={tv.id}
                                        className="d-flex align-items-center justify-content-between border rounded px-2 py-1 mb-1 bg-light"
                                        >
                                        <Link
                                            key={tv.vehicle?.id}
                                            to={path_Vehicledashboard.replace(":vehicleId", tv.vehicle?.id)}
                                            className="badge bg-light text-primary me-1"
                                        >
                                            {tv.vehicle?.name || "Sans nom"}
                                        </Link>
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
                        <td>{task.description || "—"}</td>
                        <td>{task.hours_worked}</td>
                        <td>{task.hourly_rate}</td>
                        <td className="fw-bold text-success">{task.total_cost}</td>
                        <td>
                          <div className="btn-group">
                            <button
                              onClick={() => handleEdit(task)}
                              className="btn btn-sm btn-outline-success"
                              title="Modifier"
                            >
                              <i className="ik ik-edit"></i>
                            </button>
                            <button
                              onClick={() => handleDelete(task.id)}
                              className="btn btn-sm btn-outline-danger"
                              title="Supprimer"
                            >
                              <i className="ik ik-trash-2"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ---------------- Footer ---------------- */}
          <div className="card-footer bg-light text-end">
            <button onClick={handleDownloadPdf} className="btn btn-outline-secondary">
              <i className="ik ik-printer"></i> Imprimer
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Modal Ajouter/Modifier une tâche */}
      {showTaskModal && technicien && (

            <TechnicienTaskAdd
            show={showTaskModal}
            onClose={() => {
                    setShowTaskModal(false);
                    setIsEditing(false);
                }
            }
            technicien={technicien}
            task={taskToEdit}
            isEditing={isEditing}
            onTaskAdded={(message) => {
                refreshTasks();
                refreshStats();
                Swal.fire("Ajouter/Modifier !", message, "success");
                setTaskToEdit(null);
                setIsEditing(false);
            }}
            />
      )}

      {/* ✅ Véhicules utilisés */}
      <TechnicienVehicles technician={technicien} />
    </>
  );
}
