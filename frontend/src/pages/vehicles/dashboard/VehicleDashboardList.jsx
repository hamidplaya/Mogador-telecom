//VehicleDashboardList.jsx
import { useCallback, useEffect, useState } from "react";
import { useProjectDashboard } from "../../../context/ProjectDashboarContext";
import { useVehicleDashboard } from "../../../context/VehicleDashboardContext";
import { Route_Techniciendashboard } from "../../../router";
import { Link } from "react-router-dom";
import VehicleTaskAdd from "../VehicleTaskAdd";
import VehicleTechniciens from "./VehicleTechniciens";
import VehicleProjects from "./VehicleProjects";

export default function VehicleDashboardList({ onVehicleLoaded }){

    const { vehTasks, loading,refreshTasks,refreshStats,deleteProjectTaskVehicle } = useVehicleDashboard();
    //const { deleteProjectTask } = useProjectDashboard();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [taskIdToDelete, setTaskIdToDelete] = useState(null);
    const [taskToEdit, setTaskToEdit] = useState(null);

    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);

    const path_Techniciendashboard = Route_Techniciendashboard;

    const handleedit = (e, task) => {
        e.preventDefault();
        setTaskToEdit(task);
        setShowTaskModal(true);
    };
    /* trash click */
    const handleTrashClick = useCallback((id) => {
        setTaskIdToDelete(id);
        setShowModal(true);
    }, []);
    /* confirm delete */
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteProjectTaskVehicle(taskIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshTasks();
                refreshStats();
            }
            setShowModal(false);
            setTaskIdToDelete(null);
        } catch (error) {
            if (error.response?.status === 403) {
                setErrorMessage(error.response.data.message); // تخزين الرسالة
            } else {
                setErrorMessage( error );
            }
            setShowModal(false);
        }
    };
    /* cancel Delete */
    const cancelDelete = () => {
        setShowModal(false);
        setTaskIdToDelete(null);
    };

    const handleAddTaskClick = () => {
        setShowTaskModal(true);
    };
        // imprimer :
    const handleDownloadPdf = () => {
        /*const columns = ["#", "Numéro", "Date", "Montant Total", "Status"];
        const rows = projects.map(t => [
            t.id,
            t.number,
            t.date,
            t.total_amount,
            t.status,
        ]);

        exportTablePdf("Liste des Projects", columns, rows);*/
    };

    useEffect(() => {
        if (!loading && vehTasks && vehTasks.vehicle) {
            onVehicleLoaded(vehTasks.vehicle);
            setSelectedVehicle(vehTasks.vehicle);
        }
    }, [loading, vehTasks, onVehicleLoaded]);
    return(
        <>
        <div className="col-md-12">
            <div className="card">
                    <div className="card-header d-block">
                        <div className="col-sm-12">
                            <h3>Tâches
                                {" "}
                                {vehTasks?.vehicle ? (
                                    <span className="text-red">{vehTasks.vehicle.name}</span>
                                ) : (
                                    "Dashboard"
                                )}
                            </h3>
                        </div>
                        <div className="col-sm-2 text-end float-right">
                            {/* زر لإضافة مهمة */}
                            <button
                                className="btn btn-primary"
                                onClick={handleAddTaskClick}
                            >
                                <i className="ik ik-plus"></i> Ajouter Tâche
                            </button>
                        </div>
                    </div>

                    <div className="card-body p-0 table-border-style">
                        {errorMessage && (
                            <div className="alert alert-warning alert-dismissible fade show" role="alert">
                                {typeof errorMessage === 'string'
                                    ? errorMessage
                                    : errorMessage?.message || 'Une erreur inconnue est survenue'}
                                <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                            </div>
                        )}
                        {addMessage && <div className="alert alert-success">{addMessage}</div>}
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Date</th>
                                        <th>Project</th>
                                        <th>Technicien</th>
                                        <th>Description</th>
                                        <th>Heures travaillées</th>
                                        <th>Taux</th>
                                        <th>Coût Total</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                        <td colSpan="7" className="text-center">
                                            <div className="spinner-border text-primary" role="status">
                                            <span className="sr-only">Loading...</span>
                                            </div>
                                        </td>
                                        </tr>
                                    ) : Array.isArray(vehTasks?.vehicle?.task_vehicles) && vehTasks.vehicle.task_vehicles.length > 0 ? (
                                        vehTasks.vehicle.task_vehicles.map((c) => (
                                        <tr key={c.id}>
                                            <th scope="row">{c.id}</th>
                                            <td>{c.task.task_date}</td>
                                            <td>{c.task.project?.name}</td>
                                            <td>
                                                <Link to={path_Techniciendashboard.replace(":technicienId", c.task.technician?.id)} className="btn btn-link text-primary">
                                                    {c.task.technician?.name}
                                                </Link>
                                            </td>
                                            <td>{c.task.description}</td>
                                            <td>{c.task.hours_worked}</td>
                                            <td>{c.task.hourly_rate}</td>
                                            <td>{c.task.total_cost}</td>
                                            <td>
                                            <>
                                                <a onClick={(e) => handleedit(e, c)} href="#!">
                                                <i className="ik ik-edit f-16 mr-15 text-green"></i>
                                                </a>
                                                <a
                                                href="#"
                                                className="ik ik-trash-2 f-16 text-red"
                                                onClick={() => handleTrashClick(c.id)}
                                                ></a>
                                            </>
                                            </td>
                                        </tr>
                                        ))
                                    ) : (
                                        <tr>
                                        <td colSpan="7" className="text-center">Aucune tasks trouvée.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            <div className="col-sm-2 float-left">
                                <button onClick={handleDownloadPdf} className="btn btn-primary">
                                    Imprimer
                                </button>
                            </div>

                        </div>
                    </div>
            </div>
            {/* Modal Confirmation */}
                {showModal && (
                    <div className="modal show d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Confirmation</h5>
                            <button
                            type="button"
                            className="close"
                            onClick={cancelDelete}
                            aria-label="Close"
                            >
                            <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Êtes-vous sûr de vouloir supprimer ce Tâches ?</p>
                        </div>
                        <div className="modal-footer">
                            <button onClick={confirmDelete} className="btn btn-danger">
                            Oui, Supprimer
                            </button>
                            <button onClick={cancelDelete} className="btn btn-secondary">
                            Annuler
                            </button>
                        </div>
                        </div>
                    </div>
                    </div>
                )}
                { /* add task */}
                {/* عرض الـ Modal */}
                {showTaskModal && selectedVehicle && (
                    <VehicleTaskAdd
                        vehicle={selectedVehicle}
                        onClose={() => {
                            setShowTaskModal(false);
                            setTaskToEdit(null);   // ⬅️ فرغ الـ taskToEdit
                        }}
                        taskToEdit={
                            {
                                technician_id: taskToEdit.technician_id,
                                task_date: taskToEdit.task.task_date,
                                project_id: taskToEdit.task.project_id,
                                description: taskToEdit.task.description,
                                hours_worked: taskToEdit.task.hours_worked,
                                hourly_rate: taskToEdit.task.hourly_rate,
                                total_cost: taskToEdit.task.total_cost,
                                itms:taskToEdit,
                                vehicle_id: vehTasks.vehicle.id,
                                project:taskToEdit.task.project,
                                technician:taskToEdit.task.technician,
                                id: taskToEdit.project_task_id, // ⬅️ إضافة معرف المهمة هنا
                            }
                        } // ✅ تمرير المهمة للتعديل
                        onTaskAdded={() => {
                            refreshTasks();
                            refreshStats();
                        }}
                    />
                )}
        </div>
            {/* Techniciens Vehicle Used */}
            <VehicleTechniciens vehicle={vehTasks?.vehicle} />
            {/* Projects Vehicle Used */}
            <VehicleProjects vehicle={vehTasks?.vehicle} />
        </>
    )
}
