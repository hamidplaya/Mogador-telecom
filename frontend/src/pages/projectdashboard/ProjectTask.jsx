 import { useCallback, useState } from "react";
import { useProjectDashboard } from "../../context/ProjectDashboarContext";

export default function ProjectTask({onEditTask }){

    const { projectTasks, loading,deleteProjectTask,refreshStats } = useProjectDashboard();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [taskIdToDelete, setTaskIdToDelete] = useState(null);


     const handleedit = (e, task) => {
        e.preventDefault();
        onEditTask(task);
    };
    /* trash click */
    const handleTrashClick = useCallback((id) => {
        setTaskIdToDelete(id);
        setShowModal(true);
        onEditTask(null); // ← هذا يلغي التعديل
    }, [onEditTask]);
    /* confirm delete */
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteProjectTask(taskIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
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

    return <>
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
                        <th>Technicien</th>
                        <th>Véhicules</th>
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
                    ) : projectTasks?.Tasks?.length > 0 ? (
                        projectTasks.Tasks.map((c) => (
                        <tr key={c.id}>
                            <th scope="row">{c.id}</th>
                            <td>{c.task_date}</td>
                            <td>{c.technician.name}</td>
                            <td>
                                {c.task_vehicles.length > 0
                                    ? c.task_vehicles.map((tv) => tv.vehicle?.name).join(', ')
                                    : '—'}
                            </td>
                            <td>{c.description}</td>
                            <td>{c.hours_worked}</td>
                            <td>{c.hourly_rate}</td>
                            <td>{c.total_cost}</td>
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
                        <td colSpan="7" className="text-center">Aucune dépense trouvée.</td>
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
    </>
}
