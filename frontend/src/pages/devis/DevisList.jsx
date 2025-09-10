import { useCallback, useEffect, useState } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import { debounce } from 'lodash';
import { useDevis } from "../../context/DevisContext";
import DevisAdd from "./DevisAdd";
import DevisEdit from "./DevisEdit.JSX";
import { Route_Clientdashboard, Route_Devis, Route_DevisDetails } from "../../router";
import { Link } from "react-router-dom";

export default function DevisList(){

    const { devis, deleteDevis, searchDevis, fetchDevis, pagination, loading,updateDevisStatus } = useDevis();
    const [perPage, setPerPage] = useState(10);
    const [mode, setMode] = useState('add'); // 'add' or 'edit'
    const [editeditDvs, setEditDvs] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [devisIdToDelete, setDevisIdToDelete] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const path = Route_DevisDetails;
    const path_Clientdashboard = Route_Clientdashboard;
    //const path_Devis = Route_Devis;

    /* what i add */
    const handleStatusChange = async (devisId, newStatus) => {
        try {
            const { message, errors: apiErrors } = await updateDevisStatus(devisId, newStatus);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
            }
            await fetchDevis(pagination.current_page, perPage);
        } catch (error) {
            setErrorMessage(error);
        }
    };

    const handlePageChange = useCallback(async (newPage) => {
        setMode('add');
        await fetchDevis(newPage, perPage);
    }, [fetchDevis, perPage]);

    // افعل نفس الشيء مع باقي الدوال التي تعتمد على props أو state
    const handlePerPageChange = useCallback(async (e) => {
        const value = parseInt(e.target.value, 10);
        setMode('add');
        setPerPage(value);
        await fetchDevis(1, value);
    }, [fetchDevis]);

    const handleTrashClick = useCallback((id) => {
        setMode('add');
        setDevisIdToDelete(id);
        setShowModal(true);
    }, []);

    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteDevis(devisIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
            }
            setShowModal(false);
            setDevisIdToDelete(null);
            //setErrorMessage(null); // إزالة أي رسالة سابقة عند النجاح
        } catch (error) {
            if (error.response?.status === 403) {
                setErrorMessage(error.response.data.message); // تخزين الرسالة
            } else {
                setErrorMessage( error );
            }
            setShowModal(false);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setDevisIdToDelete(null);
    };
    const handleedit = (e,dvs)=>{
        e.preventDefault();
        setMode('edit');
        setEditDvs(dvs);
    }
    const searchChange = useCallback(
        debounce(async (term) => {
            if (term.length > 2) {
                await searchDevis(term, 1, perPage);
            } else if (term.length === 0) {
                await fetchDevis(1, perPage);
            }
        }, 300),
        [searchDevis, fetchDevis, perPage]
    );
    // handle Search Change :
    const handleSearchChange = (e) => {
        setMode('add');
        searchChange(e.target.value.trim());
    };
    // imprimer :
    const handleDownloadPdf = () => {
        const columns = ["#", "Numéro", "Date", "Montant Total", "Status"];
        const rows = devis.map(t => [
            t.id,
            t.number,
            t.date,
            t.total_amount,
            t.status,
        ]);

        exportTablePdf("Liste des Devis", columns, rows);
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
            {mode === 'add' && <DevisAdd />}
            {mode === 'edit' && <DevisEdit dvs={editeditDvs} cancelEdit={() => setMode('add')} />}

            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Listes des Devis</h3></div>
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
                                {errorMessage}
                                <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                            </div>
                        )}
                        {addMessage && <div className="alert alert-success">{addMessage}</div>}
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Numéro</th>
                                        <th>Date</th>
                                        <th>Nom de projet</th>
                                        <th>Client </th>
                                        <th>Montant Ht</th>
                                        <th>Tva</th>
                                        <th>Montant Tva</th>
                                        <th>Ttc</th>
                                        <th>Status</th>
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
                                    devis.map((c) => (
                                        <tr key={c.id}>

                                            <th scope="row">
                                                {c.id}
                                            </th>

                                            <td><Link className="text-primary" to={path.replace(":devisId", c.id)}>{c.number}</Link></td>
                                            <td>{c.date}</td>
                                            <td>{c.project?.name || <span className="text-muted">Aucun projet</span>}</td>
                                            <td>
                                                <span className="btn btn-link p-0 text-red">

                                                    {c.project?.client?.name ? (
                                                        <Link to={path_Clientdashboard.replace(":clientId", c.project.client.id)} className="btn btn-link text-green">
                                                            {c.project.client.name}
                                                        </Link>
                                                    ) : (
                                                        <span className="text-muted">Aucun client</span>
                                                    )}
                                                </span>
                                            </td>
                                            <td>{c.total_ht}</td>
                                            <td>{c.tva_rate}</td>
                                            <td>{c.total_ttc-c.total_ht}</td>
                                            <td>{c.total_ttc}</td>
                                            <td>
                                                <select
                                                    className="form-control form-control-sm"
                                                    value={c.status}
                                                    onChange={(e) => handleStatusChange(c.id, e.target.value)}
                                                >
                                                    <option value="Sent">Sent</option>
                                                    <option value="Approved">Approved</option>
                                                    <option value="Rejected">Rejected</option>
                                                </select>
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
                        <p>Êtes-vous sûr de vouloir supprimer ce Devis ?</p>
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

