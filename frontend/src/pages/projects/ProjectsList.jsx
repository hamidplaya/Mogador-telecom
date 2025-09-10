import { useCallback, useEffect, useState } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import { debounce } from 'lodash';
import { Route_Clientdashboard, Route_Devis, Route_DevisDetails, Route_Projectdashboard } from "../../router";
import { Link } from "react-router-dom";
import { useProjects } from "../../context/ProjectsContext";
import ProjectsAdd from "./ProjectsAdd";
import DevisForm from "./DevisForm";

export default function ProjectsList(){

    const { projects, deleteProjects, searchProjects, fetchProjects, pagination, loading,updateProjectStatus } = useProjects();
    const [perPage, setPerPage] = useState(10);
    const [mode, setMode] = useState('add'); // 'add' or 'edit'
    const [projectToEditId, setProjectToEditId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [projectsIdToDelete, setProjectsIdToDelete] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const path = Route_DevisDetails;
    const path_Devis = Route_Devis;
    const path_Projectdashboard = Route_Projectdashboard;
    const path_Clientdashboard = Route_Clientdashboard;
    const [showDevisModal, setShowDevisModal] = useState(false);
    const [currentProject, setCurrentProject] = useState(null);

    const handleOpenDevisModal = (project) => {
        setCurrentProject(project);
        setShowDevisModal(true);
    };

    const handleCloseDevisModal = () => {
        setShowDevisModal(false);
        setCurrentProject(null);
    };
    /* update Status */
    const handleStatusChange = async (projectId, newStatus) => {
        try {
            const { message, errors: apiErrors } = await updateProjectStatus(projectId, newStatus);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
            }
            await fetchProjects(pagination.current_page, perPage);
        } catch (error) {
            //setErrorMessage(error);
            setErrorMessage(error.response?.data?.message || error.message || 'Une erreur est survenue');
        }
    };
    /* pagination page change */
    const handlePageChange = useCallback(async (newPage) => {
        setMode('add');
        await fetchProjects(newPage, perPage);
    }, [fetchProjects, perPage]);

    // افعل نفس الشيء مع باقي الدوال التي تعتمد على props أو state
    const handlePerPageChange = useCallback(async (e) => {
        const value = parseInt(e.target.value, 10);
        setMode('add');
        setPerPage(value);
        await fetchProjects(1, value);
    }, [fetchProjects]);
    /* trash click */
    const handleTrashClick = useCallback((id) => {
        setMode('add');
        setProjectsIdToDelete(id);
        setShowModal(true);
    }, []);
    /* confirm delete */
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteProjects(projectsIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
            }
            setShowModal(false);
            setProjectsIdToDelete(null);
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
        setProjectsIdToDelete(null);
    };

    const handleedit = (e, project) => {
        e.preventDefault();
        setProjectToEditId(project.id);
        setMode('edit');
    };
    /* handle Search Change :*/
    const handleSearchChange = (e) => {
        setMode('add');
        searchChange(e.target.value.trim());
    };
    /* search Change */
    const searchChange = useCallback(
        debounce(async (term) => {
            if (term.length > 2) {
                await searchProjects(term, 1, perPage);
            } else if (term.length === 0) {
                await fetchProjects(1, perPage);
            }
        }, 300),
        [searchProjects, fetchProjects, perPage]
    );

    // imprimer :
    const handleDownloadPdf = () => {
        const columns = ["#", "Numéro", "Date", "Montant Total", "Status"];
        const rows = projects.map(t => [
            t.id,
            t.number,
            t.date,
            t.total_amount,
            t.status,
        ]);

        exportTablePdf("Liste des Projects", columns, rows);
    };
    // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (addMessage) {
            const timer = setTimeout(() => setAddMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [addMessage]);
    // إخفاء الرسالة بعد 3 ثواني تلقائيًا
    useEffect(() => {
        if (errorMessage) {
            const timer = setTimeout(() => {
                setErrorMessage(null);
            }, 5000);
            return () => clearTimeout(timer); // تنظيف التايمر لو تغير errorMessage قبل الوقت
        }
    }, [errorMessage]);
    return <>

            <ProjectsAdd
                mode={mode}
                setMode={setMode}
                projectToEdit={mode === 'edit' ? projects.find(p => p.id === projectToEditId) : null}
            />

            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Listes des Projects</h3></div>
                    <div className="col-sm-3 float-right">
                        <input onChange={handleSearchChange} className="form-control" placeholder="search..." />
                    </div>
                    <div className="col-md-6 float-left"><br/>
                        <div className="form-group row">
                            <label className="col-md-2 col-form-label" htmlFor="exampleSelectGender">Show</label>
                            <div className="col-md-2">
                                <select disabled={pagination.total === 0 } className="form-control" id="exampleSelectGender" value={perPage} onChange={handlePerPageChange}>
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                            </div>
                        </div>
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
                                        <th>Nom</th>
                                        <th>Client </th>
                                        <th>Description</th>
                                        <th>Status</th>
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
                                        <td colSpan="7" className="text-center">
                                            <div className="spinner-border text-primary" role="status">
                                            <span className="sr-only">Loading...</span>
                                            </div>
                                        </td>
                                        </tr>
                                    ) : (
                                    projects.map((c) => (
                                        <tr key={c.id}>

                                            <th scope="row">
                                                {c.id}
                                            </th>
                                            <td>
                                                <Link to={path_Projectdashboard.replace(":projectId", c.id)} className="btn btn-link text-primary">
                                                    {c.name}
                                                </Link>
                                            </td>
                                            <td>
                                                <span className="btn btn-link p-0 text-green">
                                                    {/*c.client.name*/}

                                                    {c.client?.name ? (
                                                        <Link to={path_Clientdashboard.replace(":clientId", c.client.id)} className="btn btn-link text-green">
                                                            {c.client?.name}
                                                        </Link>
                                                    ) : (
                                                        <span className="text-muted">Aucun client</span>
                                                    )}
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
                                                {/* عرض أول Devis فقط */}
                                                {c.devis && c.devis.length > 0 ? (
                                                    <>
                                                        <div>
                                                            <Link to={path.replace(":devisId", c.devis[0].id)} className="text-primary">
                                                            #{c.devis[0].number} - {c.devis[0].status}
                                                            </Link>
                                                        </div>

                                                        <div className="mt-2 float-left">
                                                            <Link
                                                                to={`${path_Devis}?project_id=${c.id}`}
                                                                className="ik ik-eye mr-5 text-red"
                                                                title="Voir tous les Devis"
                                                            >

                                                            </Link>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <span className="text-muted">Aucun</span>
                                                )}

                                                {/* زر إنشاء Devis */}
                                                <div className="mt-2 float-left">
                                                    <button
                                                        className="ik ik-plus text-red"
                                                        onClick={() => {
                                                            setCurrentProject(c);
                                                            setShowDevisModal(true);
                                                        }}
                                                        title="Créer un Devis"
                                                    >
                                                    </button>
                                                </div>
                                            </td>
                                            <td>
                                                {/*c.status !== 'Approved' && (*/
                                                    <>
                                                        <a onClick={(e) => handleedit(e, c)} href="#!">
                                                            <i className="ik ik-edit f-16 mr-15 text-green"></i>
                                                        </a>
                                                        <a
                                                            href="#"
                                                            className="ik ik-trash-2 f-16 text-red"
                                                            onClick={() => handleTrashClick(c.id)}
                                                        >
                                                        </a>
                                                    </>
                                                /*)*/}
                                            </td>
                                        </tr>
                                    ))
                                    )}
                                </tbody>
                            </table>
                             {pagination.total > pagination.per_page &&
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
                        <p>Êtes-vous sûr de vouloir supprimer ce Projects ?</p>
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

