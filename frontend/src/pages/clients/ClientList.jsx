import { useCallback, useState } from "react";
import { useClients } from "../../context/ClientContext";
import ClientAdd from "./ClientAdd";
import ClientEdit from "./ClientEdit";
import { exportTablePdf } from "../../api/pdfExporter";
import { debounce } from 'lodash';
import { Link } from "react-router-dom";
import { Route_Clientdashboard } from "../../router";

export default function ClientList(){

    const { clients, deleteClient, searchClients, fetchClients, pagination, loading } = useClients();
    const [perPage, setPerPage] = useState(10);
    const [mode, setMode] = useState('add'); // 'add' or 'edit'
    const [editeditClt, setEditClt] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [clientIdToDelete, setClientIdToDelete] = useState(null);
    const path_Clientdashboard = Route_Clientdashboard;


    const handlePageChange = useCallback(async (newPage) => {
        setMode('add');
        await fetchClients(newPage, perPage);
    }, [fetchClients, perPage]);

    // افعل نفس الشيء مع باقي الدوال التي تعتمد على props أو state
    const handlePerPageChange = useCallback(async (e) => {
        const value = parseInt(e.target.value, 10);
        setMode('add');
        setPerPage(value);
        await fetchClients(1, value);
    }, [fetchClients]);

    const handleTrashClick = useCallback((id) => {
        setMode('add');
        setClientIdToDelete(id);
        setShowModal(true);
    }, []);


    const confirmDelete = async () => {
        await deleteClient(clientIdToDelete);
        setShowModal(false);
        setClientIdToDelete(null);
    };

    const cancelDelete = () => {
        setShowModal(false);
        setClientIdToDelete(null);
    };
    const handleedit = (e,clt)=>{
        e.preventDefault();
        setMode('edit');
        setEditClt(clt);
    }
    const searchChange = useCallback(
        debounce(async (term) => {
            if (term.length > 2) {
                await searchClients(term, 1, perPage);
            } else if (term.length === 0) {
                await fetchClients(1, perPage);
            }
        }, 300),
        [searchClients, fetchClients, perPage]
    );
    // handle Search Change :
    const handleSearchChange = (e) => {
        setMode('add');
        searchChange(e.target.value.trim());
    };
    // imprimer :
    const handleDownloadPdf = () => {
        const columns = ["#", "Nom", "Tel", "Email", "Adresse"];
        const rows = clients.map(t => [
            t.id,
            t.name,
            t.phone,
            t.email,
            t.address,
        ]);

        exportTablePdf("Liste des Clients", columns, rows);
    };
    return <>
            {mode === 'add' && <ClientAdd />}
            {mode === 'edit' && <ClientEdit clt={editeditClt} cancelEdit={() => setMode('add')} />}

            <div className="card">
                <div className="card-header d-block">
                    <div className="col-sm-12"><h3>Listes des clients</h3></div>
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
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Nom</th>
                                        <th>Tel</th>
                                        <th>Email</th>
                                        <th>Adresse</th>
                                        <th>Créateur</th>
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
                                    clients.map((c) => (
                                        <tr key={c.id}>

                                            <th scope="row">
                                                {c.id}
                                            </th>

                                            <td>

                                                <Link to={path_Clientdashboard.replace(":clientId", c.id)} className="btn btn-link text-primary">
                                                    {c.name}
                                                </Link>
                                            </td>
                                            <td>{c.phone}</td>
                                            <td>{c.email}</td>
                                            <td>{c.address}</td>
                                            <td>{c.creator.name}</td>
                                            <td>
                                                <a onClick={(e) => handleedit(e, c)} href="#!"><i className="ik ik-edit f-16 mr-15 text-green"></i></a>
                                                <a
                                                href="#"
                                                className="ik ik-trash-2 f-16 text-red"
                                                onClick={() => handleTrashClick(c.id)}
                                                >
                                                </a>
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

    </>
}
