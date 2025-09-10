// DevisClient.jsx
import { useCallback, useState } from "react";
import { useDevis } from "../../../context/DevisContext";
import { Link } from "react-router-dom";
import { Route_DevisDetails } from "../../../router";
import { useClientDashboard } from "../../../context/ClientDashboarContext";
import { useProjects } from "../../../context/ProjectsContext";

export default function DevisClient({ onEditDevis }) {
    const { devis, loading, pagination, deleteDevis, updateDevisStatus/*, fetchDevis,refreshDevis*/ } = useDevis();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [devisIdToDelete, setDevisIdToDelete] = useState(null);
    //const [perPage, setPerPage] = useState(10);
    const { refreshStats } = useClientDashboard();
    const { refreshProjects } = useProjects();
    const path = Route_DevisDetails;

    const handleStatusChange = async (devisId, newStatus) => {
        try {
            const { message, errors: apiErrors } = await updateDevisStatus(devisId, newStatus);

            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshStats(); // 🔥 تحديث الإحصائيات
                refreshProjects()
            }
            //await fetchDevis(pagination.current_page, perPage);
        } catch (error) {
            setErrorMessage(error);
        }
    };

    /*const handlePageChange = useCallback(async (newPage) => {
        await fetchDevis(newPage, perPage);
    }, [fetchDevis, perPage]);*/

    const handleedit = (e, devis) => {
        e.preventDefault();
        onEditDevis(devis);
    };

    const handleTrashClick = useCallback((id) => {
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
                refreshStats();           // 🔥 تحديث الإحصائيات
                refreshProjects();
            }
            setShowModal(false);
            setDevisIdToDelete(null);
        } catch (error) {
            setErrorMessage(error.response?.data?.message || error);
            setShowModal(false);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setDevisIdToDelete(null);
    };

    return (
        <>
            {errorMessage && (
                <div className="alert alert-warning alert-dismissible fade show" role="alert">
                    {typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Une erreur inconnue est survenue'}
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
                                <td colSpan="12" className="text-center">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="sr-only">Loading...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : !pagination.total ? (
                            <tr>
                                <td colSpan="12" className="text-center text-muted">Aucun devis trouvé</td>
                            </tr>
                        ) : (
                            devis.map((c) => (
                                <tr key={c.id}>
                                    <th scope="row">{c.id}</th>
                                    <td><Link className="text-primary" to={path.replace(":devisId", c.id)}>{c.number}</Link></td>
                                    <td>{c.date}</td>
                                    <td>{c.project?.name || <span className="text-muted">Aucun projet</span>}</td>
                                    <td>{c.project?.client?.name || <span className="text-muted">Aucun client</span>}</td>
                                    <td>{c.total_ht}</td>
                                    <td>{c.tva_rate}</td>
                                    <td>{c.total_ttc - c.total_ht}</td>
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
                                        <a onClick={(e) => handleedit(e, c)} href="#!">
                                            <i className="ik ik-edit f-16 mr-15 text-green"></i>
                                        </a>
                                        <a href="#" className="ik ik-trash-2 f-16 text-red" onClick={() => handleTrashClick(c.id)}></a>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Confirmation */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Confirmation</h5>
                                <button type="button" className="close" onClick={cancelDelete} aria-label="Close">
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                <p>Êtes-vous sûr de vouloir supprimer ce devis ?</p>
                            </div>
                            <div className="modal-footer">
                                <button onClick={confirmDelete} className="btn btn-danger">Oui, Supprimer</button>
                                <button onClick={cancelDelete} className="btn btn-secondary">Annuler</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
