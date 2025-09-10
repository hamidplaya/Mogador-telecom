import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Route_Devis, Route_DevisDetails, Route_Projectdashboard } from "../../../router";
import { useProjects } from "../../../context/ProjectsContext";
import DevisForm from "../../projects/DevisForm";
import { useClientDashboard } from "../../../context/ClientDashboarContext";
import { useDevis } from "../../../context/DevisContext";

export default function ProjectsClient({onEditProject  }){

    const { projects, loading, pagination,deleteProjects,updateProjectStatus,fetchProjects } = useProjects();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [projectIdToDelete, setProjectIdToDelete] = useState(null);
    const [perPage, setPerPage] = useState(10);
    const path = Route_DevisDetails;
    const path_Devis = Route_Devis;
    const path_Projectdashboard = Route_Projectdashboard;
    const [showDevisModal, setShowDevisModal] = useState(false);
    const [currentProject, setCurrentProject] = useState(null);
    const { refreshStats } = useClientDashboard();
    const { refreshDevis } = useDevis();

    const handleOpenDevisModal = (project) => {
        setCurrentProject(project);
        setShowDevisModal(true);
    };

    const handleCloseDevisModal = () => {
        setShowDevisModal(false);
        setCurrentProject(null);
    };
    /* upd
    /* what i add */
    const handleStatusChange = async (projectId, newStatus) => {
        try {
            const { message, errors: apiErrors } = await updateProjectStatus(projectId, newStatus);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshStats()
                refreshDevis()
            }
            await fetchProjects(pagination.current_page, perPage);
        } catch (error) {
            setErrorMessage(error);
        }
    };
    const handlePageChange = useCallback(async (newPage) => {
        //setMode('add');
        await fetchProjects(newPage, perPage);
    }, [fetchProjects, perPage]);


    const handleedit = (e, project) => {
        e.preventDefault();
        onEditProject(project);
    };
    /* trash click */
    const handleTrashClick = useCallback((id) => {
        setProjectIdToDelete(id);
        setShowModal(true);
    }, []);
    /* confirm delete */
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteProjects(projectIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshStats()
                refreshDevis()
            }
            setShowModal(false);
            setProjectIdToDelete(null);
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
        setProjectIdToDelete(null);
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
                            <th>Nom</th>
                            <th>Client </th>
                            <th>Description</th>
                            <th>status</th>
                            <th>Coût Total</th>
                            <th>Dépenses</th>
                            <th>Bénéfice</th>
                            <th>Date Début</th>
                            <th>Date Fin</th>
                            <th>Devis</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="12" className="text-center">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="sr-only">Loading...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : ! pagination.total ? (
                            <tr>
                                <td colSpan="12" className="text-center text-muted">
                                    Aucun projet trouvé
                                </td>
                            </tr>
                        ) : (
                            projects.map((c) => (
                                <tr key={c.id}>
                                    <th scope="row">{c.id}</th>
                                    <td>
                                        <Link
                                            to={path_Projectdashboard.replace(":projectId", c.id)}
                                            className="btn btn-link text-primary"
                                        >
                                            {c.name}
                                        </Link>
                                    </td>
                                    <td>
                                        <span className="btn btn-link p-0 text-green">
                                            {c.client?.name}
                                        </span>
                                    </td>
                                    <td>{c.description}</td>
                                    <td>
                                        <select
                                            className="form-control form-control-sm"
                                            value={c.status}
                                            onChange={(e) => handleStatusChange(c.id, e.target.value)}
                                        >
                                            <option value="Draft">Draft</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Canceled">Canceled</option>
                                        </select>
                                    </td>
                                    <td>{c.total_cost}</td>
                                    <td>{c.total_expenses}</td>
                                    <td>{c.profit}</td>
                                    <td>{c.start_date}</td>
                                    <td>{c.end_date}</td>
                                    <td>
                                        {c.devis && c.devis.length > 0 ? (
                                            <>
                                                <div>
                                                    <Link
                                                        to={path.replace(":devisId", c.devis[0].id)}
                                                        className="text-primary"
                                                    >
                                                        #{c.devis[0].number} - {c.devis[0].status}
                                                    </Link>
                                                </div>
                                                <div className="mt-2 float-left">
                                                    <Link
                                                        to={`${path_Devis}?project_id=${c.id}`}
                                                        className="ik ik-eye mr-5 text-red"
                                                        title="Voir tous les Devis"
                                                    ></Link>
                                                </div>
                                            </>
                                        ) : (
                                            <span className="text-muted">Aucun</span>
                                        )}

                                        <div className="mt-2 float-left">
                                            <button
                                                className="ik ik-plus text-red"
                                                onClick={() => {
                                                    setCurrentProject(c);
                                                    setShowDevisModal(true);
                                                }}
                                                title="Créer un Devis"
                                            ></button>
                                        </div>
                                    </td>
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
                        )}
                    </tbody>
                </table>
                {/**/pagination.total > pagination.per_page &&
            <nav aria-label="Page navigation example ">
                <ul className="pagination float-right">
                    <li className={`page-item ${pagination.current_page === 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(pagination.current_page - 1)}>Previous</button>
                    </li>
                    {[...Array(pagination.last_page)].map((_, i) => (
                        <li key={i} className={`page-item ${pagination.current_page === i + 1 ? 'active' : ''}`}>
                            <button className="page-link" onClick={() => handlePageChange(i + 1)}>
                            {i + 1}
                            </button>
                        </li>
                    ))}
                    <li className={`page-item ${pagination.current_page === pagination.last_page ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(pagination.current_page + 1)}>Next</button>
                    </li>
                </ul>
            </nav>}
            { pagination.total &&
            <div className="col-sm-2 float-left">
                <button onClick={handleDownloadPdf} className="btn btn-primary">
                    Imprimer
                </button>
            </div>
            }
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
            {showDevisModal  && currentProject && (
                <div className="modal show d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Créer un Devis</h5>
                            <button type="button" className="close" onClick={handleCloseDevisModal}>
                                <span>&times;</span>
                            </button>
                        </div>
                        <DevisForm
                            projectId={currentProject.id}
                            clientId={currentProject.client_id}
                            projectName={currentProject.name}
                            onClose={handleCloseDevisModal}

                        />
                    </div>
                    </div>
                </div>
            )}
    </>
}
