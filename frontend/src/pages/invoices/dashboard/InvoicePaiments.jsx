//InvoicePaiments.jsx

import { useCallback, useState } from "react";
import PaymentModal from "../PaymentModal";
import { usePayments } from "../../../context/PaymentContext";
import { useInvoiceDashboard } from "../../../context/InvoiceDashboardContext";

export default function InvoicePaiments({ invoice,onChange }) {

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    const { deletePayment } = usePayments();
    const { refreshRelations, refreshStats } = useInvoiceDashboard();
    const [ errorMessage, setErrorMessage] = useState(null);
    const [ addMessage, setAddMessage] = useState(null);
    const [ showModal, setShowModal] = useState(false);
    const [ paimentIdToDelete, setPaimentIdToDelete] = useState(null);

    const openPaymentModal = (invoice) => {
        setSelectedInvoice(invoice);
        setShowPaymentModal(true);
    };

    const closePaymentModal = () => {
        setShowPaymentModal(false);
        setSelectedInvoice(null);
    };

    /* حذف Devis */
    const handleTrashClick = useCallback((id) => {
        setPaimentIdToDelete(id);
        setShowModal(true);
    }, []);
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deletePayment(paimentIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                onChange && onChange();
                await refreshRelations();
                await refreshStats();
            }
        } catch (error) {
            setErrorMessage(error.response?.data?.message || "Erreur inconnue");
        } finally {
            setShowModal(false);
            setPaimentIdToDelete(null);
        }
    };

    const cancelDelete = () => {
        setShowModal(false);
        setPaimentIdToDelete(null);
    };
    /** ---------------- Edit Payment ---------------- */
    const [editingPayment, setEditingPayment] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((payment) => {
        console.log("Editing payment:", payment);
        console.log("Editing invoice:", invoice);
        setEditingPayment(payment);
        setIsEditing(true);
        openPaymentModal(invoice || null);
    }, [invoice]);

    if (!invoice || !Array.isArray(invoice.payments)) {
        return (
            <div className="card mt-3">
                <div className="card-body">
                    <p className="text-muted">Aucun paiement trouvé.</p>
                </div>
            </div>
        );
    }
    return <>
        <div className="card mt-3">
            <div className="card-header d-block">
                <h3>Paiements de la Facture <span className="text-primary">#{invoice.number}</span></h3>
                {/* 🔹 زر إضافة الدفع */}
                <button
                    className="btn btn-primary float-right"
                    onClick={() => openPaymentModal(invoice)}
                >
                    <i className="ik ik-plus"></i> Ajouter Paiement
                </button>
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
                <div className="table-responsive">
                    <table className="table table-hover table-bordered mb-0">
                        <thead className="thead-light">
                            <tr>
                                <th>#</th>
                                <th>Date</th>
                                <th>Méthode</th>
                                <th>Montant</th>
                                <th>Détails</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoice.payments.length > 0 ? (
                                invoice.payments.map((p) => (
                                    <tr key={p.id}>
                                        <td>{p.id}</td>
                                        <td>{p.payment_date}</td>
                                        <td>
                                            <span className="badge badge-info text-uppercase">
                                                {p.method}
                                            </span>
                                        </td>
                                        <td><b>{p.amount} DH</b></td>
                                        <td>
                                            {p.method === "check" && p.cheque ? (
                                                <>
                                                    <span>Chèque N°: <b>{p.cheque.number}</b></span><br />
                                                    <span>Banque: {p.cheque.bank_name}</span>
                                                </>
                                            ) : p.method === "bill" && p.bill ? (
                                                <span>Réf Facture: {p.bill.reference}</span>
                                            ) : p.method === "bank" && p.bank ? (
                                                <span>Virement: {p.bank.reference}</span>
                                            ) : (
                                                <span>-</span>
                                            )}
                                        </td>
                                        {/* ✅ Action buttons */}
                                        <td className="text-center">
                                            {/* تعديل Payment */}
                                            <button
                                                className="btn btn-link text-primary p-0 me-2"
                                                onClick={() => handleEditClick(p)}
                                                title="Modifier"
                                            >
                                                <i className="ik ik-edit f-16"></i> {/* أيقونة تعديل */}
                                            </button>

                                            {/* حذف Payment */}
                                            <button
                                                className="btn btn-link text-danger p-0"
                                                onClick={() => handleTrashClick(p.id)}
                                                title="Supprimer"
                                            >
                                                <i className="ik ik-trash-2 f-16"></i> {/* أيقونة حذف */}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">
                                        Aucun paiement trouvé.
                                    </td>
                                </tr>
                            )}
                        </tbody>

                        {/* ✅ Footer Totaux */}
                        {invoice.payments.length > 0 && (
                            <tfoot className="bg-light">
                                <tr>
                                    <th colSpan="3" className="text-right">💰 Total Paiements :</th>
                                    <th colSpan="2" className="text-success">
                                        {invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0)} DH
                                    </th>
                                </tr>
                                <tr>
                                    <th colSpan="3" className="text-right">🧾 Montant Facture :</th>
                                    <th colSpan="2" className="text-primary">
                                        {invoice.total_amount} DH
                                    </th>
                                </tr>
                                <tr>
                                    <th colSpan="3" className="text-right">⚖️ Reste à Payer :</th>
                                    <th colSpan="2" className={
                                        invoice.total_amount -
                                        invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) === 0
                                            ? "text-success"
                                            : "text-danger"
                                    }>
                                        {invoice.total_amount -
                                            invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0)} DH
                                    </th>
                                </tr>
                            </tfoot>
                        )}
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
                            <p>Êtes-vous sûr de vouloir supprimer ce paiment ?</p>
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
        {/* 🔹 Modal Payment */}
        <PaymentModal
            show={showPaymentModal}
            //onClose={closePaymentModal}
            onClose={() => {
                closePaymentModal();
            }}
            invoice={selectedInvoice}

            payment={editingPayment}
            isEditing={isEditing}
            onAdded={(message) => {
                setAddMessage(message);
                onChange && onChange();
                setEditingPayment(null);
                setIsEditing(false);
                setErrorMessage(null);
                setTimeout(() => setAddMessage(null), 3000); // 🔄 تنظيف الرسالة بعد 3 ثواني
            }}
        />
    </>
}
