//InvoiceModal.jsx
import { useEffect, useState } from "react";
import { useDevis } from "../../context/DevisContext";
import { validateInvoice } from "../../validators/Validator";

export default function InvoiceModal({ show, onClose, devis }) {
    const initialState = {
        number: "",
        date: "",
        status: "Draft",
        type: "",
        total_amount: 0,
    };
    const { addInvoice ,getLatestInvoiceNumber} = useDevis();
    const [invoice, setInvoice] = useState(initialState);
    const [loading, setLoading] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const [message, setMessage] = useState(null);

    // ✅ عند فتح المودال: تهيئة رقم وتاريخ الفاتورة

    useEffect(() => {
        if (show) {
            const today = new Date().toISOString().split("T")[0];
            setInvoice(prev => ({ ...prev, date: today,total_amount: devis?.total_ttc ?? 0}));
            // لا نولّد number حتى يختار type
        }
  }, [show]);

    // إذا تم إغلاق المودال نعيد الحالة الابتدائية (اختياري، يساعد على "fresh" modal)
    useEffect(() => {
        if (!show) {
            setInvoice(initialState);
        }
    }, [show]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setInvoice((prev) => ({
        ...prev,
        // إذا حقل المبلغ: نحول إلى رقم (اختياري)
        [name]: name === "total_amount" ? (value === "" ? "" : parseFloat(value)) : value,
        }));
    };
    // ✅ إعادة تهيئة القيم عند غلق المودال
    const handleClose = () => {
        setInvoice(initialState);
        setFormErrors({});
        setMessage(null);
        onClose();
    };
    const handleSave = async (e) => {
        e.preventDefault();
        const dataToSend = {
            ...invoice,
            devis_id: devis?.id,
        };
        const errors = validateInvoice(dataToSend);
            if (Object.keys(errors).length > 0) return setFormErrors(errors);

        setFormErrors({});
        setLoading(true);

        try {
            const { message, errors: apiErrors } = await addInvoice(dataToSend);
            if (apiErrors) return setFormErrors(apiErrors);

            setMessage(message);
            setTimeout(() => handleClose(), 1200);
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Une erreur est survenue.",
            });
        } finally {
            setLoading(false);
        }
        setLoading(false);
    };

    // لا تعيد null قبل تعريف الـ hooks — (هنا كل الـ hooks فوق هذا السطر)
    if (!show) return null;

    return (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">
                            Créer une facture pour Devis #{devis?.number}
                        </h5>
                        <button
                            type="button"
                            className="close"
                            onClick={onClose}
                            aria-label="Close"
                        >
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    {message && (
                        <div
                        className={`alert ${
                            message.type === "error" ? "alert-danger" : "alert-success"
                        } text-center`}
                        >
                        {message.text || message}
                        </div>
                    )}
                    <form onSubmit={handleSave}>
                        <div className="modal-body">
                            <div className="col-md-12">
                                <label className="form-label fw-semibold d-flex justify-content-between align-items-center">
                                    <span>Numéro :</span>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={async () => {
                                            if (!invoice.type) {
                                                alert("Veuillez choisir le type d'abord !");
                                                return;
                                            }
                                            const number = await getLatestInvoiceNumber(invoice.type);
                                            setInvoice(prev => ({ ...prev, number }));
                                        }}
                                    >
                                    <i className="ik ik-hash me-1"></i> Générer
                                    </button>
                                </label>

                                <div className="form-group">
                                    {/*<label>Numéro de facture</label>*/}
                                    <input
                                        type="text"
                                        className={`form-control ${
                                            formErrors.number ? "is-invalid" : ""
                                        }`}
                                        value={invoice.number}
                                        name="number"
                                        onChange={handleChange}
                                        placeholder="INV-0001"
                                    />
                                    {formErrors.number && (
                                        <div className="invalid-feedback d-block">
                                            {formErrors.number[0]}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="col-md-12">
                                <div className="form-group">
                                        <label className="form-label fw-semibold">Type</label>
                                        <select
                                            name="type"
                                            value={invoice.type}
                                            onChange={async (e) => {
                                                const type = e.target.value;

                                                setInvoice(prev => ({ ...prev, type }));

                                                if (type) {
                                                    const number = await getLatestInvoiceNumber(type);
                                                    setInvoice(prev => ({ ...prev, number }));
                                                }
                                            }}
                                            className={`form-control ${
                                                formErrors.type ? "is-invalid" : ""
                                            }`}
                                        >
                                            <option value=""></option>
                                            <option value="HT">HT</option>
                                            <option value="TTC">TTC</option>
                                        </select>
                                        {formErrors.type && (
                                            <div className="invalid-feedback d-block">
                                                {formErrors.type[0]}
                                            </div>
                                        )}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Date</label>
                                <input
                                    type="date"
                                    className={`form-control ${
                                        formErrors.date ? "is-invalid" : ""
                                    }`}
                                    value={invoice.date}
                                    name="date"
                                    onChange={handleChange}
                                />
                                {formErrors.date && (
                                    <div className="invalid-feedback d-block">
                                        {formErrors.date[0]}
                                    </div>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Montant</label>
                                <input
                                    type="number"
                                    className={`form-control ${
                                        formErrors.total_amount ? "is-invalid" : ""
                                    }`}
                                    value={invoice.total_amount}
                                    name="total_amount"
                                    onChange={handleChange}

                                />
                                {formErrors.total_amount && (
                                    <div className="invalid-feedback d-block">
                                        {formErrors.total_amount[0]}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">

                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? "Création..." : "Créer"}
                            </button>
                            <button
                                onClick={onClose}
                                type="button"
                                className="btn btn-secondary"
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
