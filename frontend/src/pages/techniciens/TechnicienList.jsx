import { useCallback, useRef, useState } from "react";
import { useTechniciens } from "../../context/TechnicienContext.";
import TechnicienAdd from "./TechnicienAdd";
import TechnicienEdit from "./TechnicienEdit";
import { debounce } from 'lodash';
import { exportTablePdf } from "../../api/pdfExporter";
import TechnicienTaskAdd from "./TechnicienTaskAdd";
import { Link } from "react-router-dom";
import { Route_Techniciendashboard } from "../../router";



export default function TechnicienList(){

    const { techniciens, deleteTechnicien, searchTechniciens, fetchTechniciens, pagination } = useTechniciens();
    const [perPage, setPerPage] = useState(10);
    const [mode, setMode] = useState('add'); // 'add' or 'edit'
    const [editeditTch, setEditeditTch] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [technicienIdToDelete, setTechnicienIdToDelete] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const tableRef = useRef();
    const path_Techniciendashboard = Route_Techniciendashboard;
    // state جديد
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedTechnicien, setSelectedTechnicien] = useState(null);

    const handleAddTaskClick = (technicien) => {
        setSelectedTechnicien(technicien);
        setShowTaskModal(true);
        //console.log("selectedTechnicien :",selectedTechnicien);
    };

    const handlePageChange = useCallback(async (newPage) => {
        setMode('add');
        setIsLoading(true);
        await fetchTechniciens(newPage, perPage);
        setIsLoading(false);
    }, [fetchTechniciens, perPage]);

// افعل نفس الشيء مع باقي الدوال التي تعتمد على props أو state
    const handlePerPageChange = useCallback(async (e) => {
        const value = parseInt(e.target.value, 10);
        setMode('add');
        setPerPage(value);
        setIsLoading(true);
        await fetchTechniciens(1, value);
        setIsLoading(false);
    }, [fetchTechniciens]);

    const handleTrashClick = useCallback((id) => {
        setMode('add');
        setTechnicienIdToDelete(id);
        setShowModal(true);
    }, []);

    /* confirm delete */
    const confirmDelete = async () => {
        setIsLoading(true);
        try {
            const { message, errors: apiErrors } = await deleteTechnicien(technicienIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
            }
            setShowModal(false);
            setTechnicienIdToDelete(null);
        } catch (error) {
            if (error.response?.status === 403) {
                setErrorMessage(error.response.data.message); // تخزين الرسالة
            } else {
                setErrorMessage( error );
            }
            setShowModal(false);
        }
        setIsLoading(false);
    };
    const cancelDelete = () => {
        setShowModal(false);
        setTechnicienIdToDelete(null);
    };
    const handleedit = (e,tch)=>{
        e.preventDefault();
        setMode('edit');
        setEditeditTch(tch);
    }
    const searchChange = useCallback(
        debounce(async (term) => {
            setIsLoading(true);
            if (term.length > 2) {
                await searchTechniciens(term, 1, perPage);
            } else if (term.length === 0) {
                await fetchTechniciens(1, perPage);
            }
            setIsLoading(false);
        }, 300),
        [searchTechniciens, fetchTechniciens, perPage]
    );
    // handle Search Change :
    const handleSearchChange = (e) => {
        setMode('add');
        searchChange(e.target.value.trim());
    };
    // imprimer :
    const handleDownloadPdf = () => {
        const columns = ["#", "Nom", "Type", "Tel", "Email", "Adresse", "Créateur"];
        const rows = techniciens.map(t => [
            t.id,
            t.name,
            t.type_level,
            t.phone,
            t.email,
            t.address,
            t.creator.name,
        ]);

        exportTablePdf("Liste des Techniciens", columns, rows);
    };
    return <>
            {mode === 'add' && <TechnicienAdd/>}
            {mode === 'edit' && <TechnicienEdit tch={editeditTch} cancelEdit={() => setMode('add')} />}

            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Listes des Techniciens</h3></div>
                    <div className="col-sm-3 float-right">
                        <input onChange={handleSearchChange} className="form-control" placeholder="search..." />
                    </div>
                    <div className="col-md-6 float-left"><br/>
                        <div className="form-group row">
                            <label className="col-md-2 col-form-label" htmlFor="exampleSelectGender">Show</label>
                            <div className="col-md-2">
                                <select disabled={pagination.total === 0} className="form-control" id="exampleSelectGender" value={perPage} onChange={handlePerPageChange}>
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
                            <div ref={tableRef}>
                                <table className="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Nom</th>
                                            <th>Type</th>
                                            <th>Tel</th>
                                            <th>Email</th>
                                            <th>Adresse</th>
                                            <th>Créateur</th>
                                            <th className="no-print">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {isLoading ? (
                                            <tr>
                                            <td colSpan="7" className="text-center">
                                                <div className="spinner-border text-primary" role="status">
                                                <span className="sr-only">Loading...</span>
                                                </div>
                                            </td>
                                            </tr>
                                        ) : (
                                        techniciens.map((t) => (
                                            <tr key={t.id}>

                                                <th scope="row">
                                                    {t.id}
                                                </th>

                                                <td>
                                                    <Link to={path_Techniciendashboard.replace(":technicienId", t.id)} className="btn btn-link text-primary">
                                                        {t.name}
                                                    </Link>
                                                </td>
                                                <td>{t.type_level}</td>
                                                <td>{t.phone}</td>
                                                <td>{t.email}</td>
                                                <td>{t.address}</td>
                                                <td>{t.creator.name}</td>
                                                <td className="no-print">
                                                    <a onClick={(e) => handleedit(e, t)} href="#!"><i className="ik ik-edit f-16 mr-15 text-green"></i></a>
                                                    <a
                                                        href="#"
                                                        className="ik ik-trash-2 f-16 text-red"
                                                        onClick={() => handleTrashClick(t.id)}
                                                    >
                                                    </a>
                                                    {/* زر جديد */}
                                                    {/* أيقونة جديدة لإضافة مهمة */}
                                                    <a href="#!" onClick={() => handleAddTaskClick(t)}>
                                                        <i className="ik ik-plus-square f-16 text-primary ml-2"></i>
                                                    </a>
                                                </td>
                                            </tr>
                                        ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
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
                                </nav>
                            }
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
                        <p>Êtes-vous sûr de vouloir supprimer ce client ?</p>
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
            {/* عرض الـ Modal*/}
            {showTaskModal && selectedTechnicien && (
                <TechnicienTaskAdd
                    technicien={selectedTechnicien}
                    onClose={() => setShowTaskModal(false)}
                />
            )}

    </>
}
