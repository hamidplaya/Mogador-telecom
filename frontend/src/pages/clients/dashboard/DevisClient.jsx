// DevisClient.jsx
import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDevis } from "../../../context/DevisContext";
import { useClientDashboard } from "../../../context/ClientDashboarContext";
import { useProjects } from "../../../context/ProjectsContext";
import { Route_DevisDetails } from "../../../router";

export default function DevisClient({ onEditDevis }) {
    const { devis, loading, pagination, deleteDevis, updateDevisStatus } = useDevis();
    const { refreshStats } = useClientDashboard();
    const { refreshProjects } = useProjects();
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [devisIdToDelete, setDevisIdToDelete] = useState(null);

    const handleStatusChange = async (devisId, newStatus) => {
        try {
            const { message, errors: apiErrors } = await updateDevisStatus(devisId, newStatus);
            if (apiErrors) setErrorMessage(apiErrors);
            else {
                setErrorMessage(null);
                setSuccessMessage(message);
                refreshStats();
                refreshProjects();
            }
        } catch (error) {
            setErrorMessage(error);
        }
    };

    const handleEdit = (e, d) => {
        e.preventDefault();
        onEditDevis(d);
    };

    const openDeleteModal = useCallback((id) => {
        setDevisIdToDelete(id);
        setShowModal(true);
    }, []);

    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteDevis(devisIdToDelete);
            if (apiErrors) setErrorMessage(apiErrors);
            else {
                setErrorMessage(null);
                setSuccessMessage(message);
                refreshStats();
                refreshProjects();
            }
        } catch (error) {
            setErrorMessage(error.response?.data?.message || error);
        } finally {
            setShowModal(false);
            setDevisIdToDelete(null);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setDevisIdToDelete(null);
    };

    const renderRows = () => {
        if (loading) return (
            <tr><td colSpan="12" className="text-center"><div className="spinner-border text-primary" role="status"></div></td></tr>
        );
        if (!pagination.total) return (
            <tr><td colSpan="12" className="text-center text-muted">Aucun devis trouvé</td></tr>
        );
        return devis.map((d) => (
            <tr key={d.id}>
                <th>{d.id}</th>
                <td><Link className="text-primary" to={Route_DevisDetails.replace(":devisId", d.id)}>{d.number}</Link></td>
                <td>{d.date}</td>
                <td>{d.project?.name || <span className="text-muted">Aucun projet</span>}</td>
                <td>{d.project?.client?.name || <span className="text-muted">Aucun client</span>}</td>
                <td>{d.total_ht}</td>
                <td>{d.tva_rate}</td>
                <td>{d.total_ttc - d.total_ht}</td>
                <td>{d.total_ttc}</td>
                <td>
                    <select className="form-control form-control-sm" value={d.status} onChange={(e) => handleStatusChange(d.id, e.target.value)}>
                        <option value="Sent">Sent</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                </td>
                <td>
                    <a onClick={(e) => handleEdit(e, d)} href="#!"><i className="ik ik-edit f-16 mr-15 text-green"></i></a>
                    <a href="#!" className="ik ik-trash-2 f-16 text-red" onClick={() => openDeleteModal(d.id)}></a>
                </td>
            </tr>
        ));
    };

    return (
        <>
            {errorMessage && <div className="alert alert-warning alert-dismissible fade show">{typeof errorMessage === "string" ? errorMessage : errorMessage?.message || 'Erreur'}<button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button></div>}
            {successMessage && <div className="alert alert-success">{successMessage}</div>}

            <div className="table-responsive">
                <table className="table table-hover">
                    <thead>
                        <tr>
                            {["#", "Numéro", "Date", "Nom de projet", "Client", "Montant Ht", "Tva", "Montant Tva", "Ttc", "Status", "Action"].map(h => <th key={h}>{h}</th>)}
                        </tr>
                    </thead>
                    <tbody>{renderRows()}</tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal show d-block" tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Confirmation</h5>
                                <button type="button" className="close" onClick={cancelDelete}>&times;</button>
                            </div>
                            <div className="modal-body"><p>Êtes-vous sûr de vouloir supprimer ce devis ?</p></div>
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
