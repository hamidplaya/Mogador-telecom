//InvoiceDashboardList.jsx
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useInvoiceDashboard } from "../../../context/InvoiceDashboardContext";
import InvoiceDevisAdd from "./InvoiceDevisAdd";
import InvoicePaiments from "./InvoicePaiments";
import { exportTablePdf } from "../../../api/pdfExporter";
import WidgetInvoice from "./WidgetInvoice";

export default function InvoiceDashboardList({ onInvoiceLoaded }) {
    const { invRelations, loading, refreshRelations, refreshStats, deleteInvoiceDevis,invStats } = useInvoiceDashboard();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [devisIdToDelete, setDevisIdToDelete] = useState(null);
    const [showDevisModal, setShowDevisModal] = useState(false);

    // 🟦 NEW: استدعاء invRelations عند التحميل
    useEffect(() => {
        refreshRelations();
        refreshStats();
    }, [refreshRelations, refreshStats]);

    /* حذف Devis */
    const handleTrashClick = useCallback((id) => {
        setDevisIdToDelete(id);
        setShowModal(true);
    }, []);

    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteInvoiceDevis(devisIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshRelations();
                refreshStats();
            }
        } catch (error) {
            setErrorMessage(error.response?.data?.message || "Erreur inconnue");
        } finally {
            setShowModal(false);
            setDevisIdToDelete(null);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setDevisIdToDelete(null);
    };

    const handleAddDevisClick = () => {
        setShowDevisModal(true);
    };

    const handleDownloadPdf = () => {
        const columns = ["#", "Date", "Devis", "Status", "Projet", "Client", "Montant HT", "Taux TVA", "Total TTC"];
        const rows = invRelations.devis.map(t => [
            t.id,
            t.date,
            t.number,
            t.status,
            t.project?.name || "N/A",
            t.project?.client?.name || "N/A",
            t.total_ht,
            t.tva_rate,
            t.total_amount,
        ]);
        exportTablePdf("Liste des factures", columns, rows);
    };

    useEffect(() => {
        if (!loading && invRelations?.invoice) {
            onInvoiceLoaded(invRelations.invoice);
        }
    }, [loading, invRelations, onInvoiceLoaded]);

    return (
        <>
        {/* WidgetInvoice */}
                {invStats && <WidgetInvoice Stats={invStats} />}
        <div className="row">
            <div className="col-md-12">
                <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h3 className="mb-0">Les devis de la
                            Facture{" "}
                            {invRelations?.invoice ? (
                                <span className="text-primary">#{invRelations.invoice.number}</span>
                            ) : (
                                "Dashboard"
                            )}
                        </h3>
                        <div className="d-flex gap-2">
                            <button className="btn btn-primary" onClick={handleAddDevisClick}>
                                <i className="ik ik-plus"></i> Ajouter
                            </button>
                            <button className="btn btn-outline-secondary" onClick={handleDownloadPdf}>
                                <i className="ik ik-printer"></i> Imprimer
                            </button>
                        </div>
                    </div>

                    <div className="card-body p-0 table-border-style">
                        {/* Messages */}
                        {errorMessage && (
                            <div className="alert alert-warning alert-dismissible fade show m-3" role="alert">
                                {typeof errorMessage === "string"
                                    ? errorMessage
                                    : errorMessage?.message || "Une erreur inconnue est survenue"}
                                <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                            </div>
                        )}
                        {addMessage && <div className="alert alert-success m-3">{addMessage}</div>}

                        {/* Table */}
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>#</th>
                                        <th>Date</th>
                                        <th>Devis</th>
                                        <th>Status</th>
                                        <th>Projet</th>
                                        <th>Client</th>
                                        <th>Montant HT</th>
                                        <th>Taux TVA</th>
                                        <th>Total TTC</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="10" className="text-center py-4">
                                                <div className="spinner-border text-primary" role="status"></div>
                                            </td>
                                        </tr>
                                    ) : Array.isArray(invRelations?.devis) && invRelations.devis.length > 0 ? (
                                        invRelations.devis.map((c) => (
                                            <tr key={c.id}>
                                                <td>{c.id}</td>
                                                <td>{c.date}</td>
                                                <td>{c.number}</td>
                                                <td>{c.status}</td>
                                                <td>
                                                    {c.project?.name ? (
                                                        <Link className="text-primary">{c.project.name}</Link>
                                                    ) : (
                                                        <span className="text-muted">Aucun projet</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {c.project?.client?.name ? (
                                                        <Link className="text-success">{c.project.client.name}</Link>
                                                    ) : (
                                                        <span className="text-muted">Aucun client</span>
                                                    )}
                                                </td>
                                                <td>{c.total_ht}</td>
                                                <td>{c.tva_rate}%</td>
                                                <td>{c.total_amount}</td>
                                                <td>
                                                    <button
                                                        className="btn btn-link text-danger p-0"
                                                        onClick={() => handleTrashClick(c.pivot.id)}
                                                    >
                                                        <i className="ik ik-trash-2 f-16"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="10" className="text-center text-muted py-4">
                                                Aucune devis trouvée.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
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
                                    <button type="button" className="close" onClick={cancelDelete}>
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <p>Êtes-vous sûr de vouloir supprimer ce devis ?</p>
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

                {/* Paiements */}
                <InvoicePaiments
                    invoice={invRelations?.invoice}
                    onChange={() => {
                        refreshRelations();
                        refreshStats();
                    }}
                />

                {/* Modal Add Devis */}
                {showDevisModal && (
                    <InvoiceDevisAdd
                        invoice={invRelations?.invoice}
                        onClose={() => {
                            setShowDevisModal(false)
                            refreshRelations();
                            refreshStats();
                        }}
                    />
                )}
            </div>
        </div>
    </>
    );
}

