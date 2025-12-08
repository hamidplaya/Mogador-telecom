//BankAccountsModal.jsx
import { useEffect, useState } from "react";
import { validateBankAccount } from "../../validators/Validator";
import { useBankAccounts } from "../../context/BankAccountContext";

export default function BankAccountsModal({
    show,
    onClose,
    selectedBankAccount = null,
    isEditing = false,
    onAdded,
}) {
    const { addBankAccount, updateBankAccount } = useBankAccounts();

    const initialState = {
        id: null,
        name: "",
        bank_name: "",
        account_number: "",
        currency: "MAD",
        opening_balance: 0,
    };
    const [form, setForm] = useState(initialState);
    const [formErrors, setFormErrors] = useState({});
    const [feedback, setFeedback] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        if (!show) return;

        if (isEditing && selectedBankAccount) {
        // 👉 Mode EDIT (تعديل مهمة واحدة)
        setForm({
            id: selectedBankAccount.id,
            name: selectedBankAccount.name || "",
            bank_name: selectedBankAccount.bank_name || "",
            account_number: selectedBankAccount.account_number || "",
            opening_balance: selectedBankAccount.opening_balance || 0,
            currency: selectedBankAccount.currency || "MAD",
        });

        setFeedback({ type: "", message: "" });
        setFormErrors({});
        } else {
            // 👉 Mode ADD (إضافة عدة مهام)
            setForm({ ...initialState });
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        }
    }, [show, isEditing, selectedBankAccount]);

    /* handle Change  */
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };
    // --------------------- SUBMIT (ADD OR UPDATE) ---------------------
      const handleSubmitAll = async (e) => {

        e.preventDefault();
        const validationErrors = validateBankAccount(form);
        if (Object.keys(validationErrors).length > 0) {
            setFormErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            let response;
            if (isEditing) {
                response = await updateBankAccount(form.id, form);
            } else {
                response = await addBankAccount(form);
            }

            if (response.errors) {
                setFeedback({
                    type: "danger",
                    message: response.errors || "Erreur inconnue",
                });
            } else {
                setFeedback({
                    type: "success",
                    message: "Avance modifiée dans la liste temporaire ✔️",
                });
                onAdded(response.message);
                onClose();
                setForm(initialState);
            }
        } catch (error) {
            setFeedback({
                type: "danger",
                message: error.response?.data?.message || "Erreur inconnue",
            });
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    /* Render Modal */
    return (
    <>
        <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg rounded-4">
                {/* Header */}
                <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">
                    {isEditing ? "✏️ Modifier une Compte bancaire" : "➕ Ajouter une Compte bancaire"}
                </h5>
                <button className="btn-close" onClick={onClose}></button>
                </div>

                <div className="modal-body">
                    {feedback.message && (
                        <div className={`alert alert-${feedback.type}`}>
                            {typeof feedback.message === "string" ? (
                            feedback.message
                            ) : (
                            <ul className="mb-0">
                                {Object.entries(feedback.message).map(([field, messages]) =>
                                messages.map((msg, i) => (
                                    <li key={`${field}-${i}`}>
                                    <strong>{field}:</strong> {msg}
                                    </li>
                                ))
                                )}
                            </ul>
                            )}
                        </div>
                    )}

                {/* FORM */}
                <div className="border rounded p-3 mb-4 bg-light">
                    {/* name */}
                    <div className="mb-2">
                        <label className="form-label">Le titulaire</label>
                        <input
                            type="text"
                            name="name"
                            className={`form-control ${
                            formErrors.name ? "is-invalid" : ""
                            }`}
                            value={form.name}
                            onChange={handleChange}
                        />
                        {formErrors.name && (
                            <div className="invalid-feedback">
                            {formErrors.name}
                            </div>
                        )}
                    </div>
                    {/* bank_name */}
                    <div className="mb-2">
                        <label className="form-label">Nom de la banque</label>
                        <input
                            type="text"
                            name="bank_name"
                            className={`form-control ${
                            formErrors.bank_name ? "is-invalid" : ""
                            }`}
                            value={form.bank_name}
                            onChange={handleChange}
                        />
                        {formErrors.bank_name && (
                            <div className="invalid-feedback">
                            {formErrors.bank_name}
                            </div>
                        )}
                    </div>
                    {/* account_number */}
                    <div className="mb-2">
                        <label className="form-label">Numéro de compte</label>
                        <input
                            type="text"
                            name="account_number"
                            className={`form-control ${
                            formErrors.account_number ? "is-invalid" : ""
                            }`}
                            value={form.account_number}
                            onChange={handleChange}
                        />
                        {formErrors.account_number && (
                            <div className="invalid-feedback">
                            {formErrors.account_number}
                            </div>
                        )}
                    </div>
                    {/* currency */}
                    <div className="mb-2">
                        <label className="form-label">Devise</label>
                        <input
                            type="text"
                            name="currency"
                            className={`form-control ${
                            formErrors.currency ? "is-invalid" : ""
                            }`}
                            value={form.currency}
                            onChange={handleChange}
                        />
                        {formErrors.currency && (
                            <div className="invalid-feedback">
                            {formErrors.currency}
                            </div>
                        )}
                    </div>

                    {/* opening_balance */}
                    <div className="row">
                    <div className="col-md-4 mb-2">
                        <label className="form-label">Solde d'ouverture</label>
                        <input
                            type="number"
                            name="opening_balance"
                            className={`form-control ${
                                formErrors.opening_balance ? "is-invalid" : ""
                            }`}
                            value={form.opening_balance}
                            onChange={handleChange}
                        />
                        {formErrors.opening_balance && (
                        <div className="invalid-feedback">
                            {formErrors.opening_balance}
                        </div>
                        )}
                    </div>
                    </div>


                </div>


                </div>

                <div className="modal-footer">
                <button className="btn btn-secondary" onClick={onClose}>
                    Fermer
                </button>
                <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={handleSubmitAll}
                >
                    {loading
                    ? isEditing
                    ? "⏳ Modification..."
                    : "⏳ Ajout..."
                    : isEditing
                    ? "Modifier"
                    : "Ajouter"}
                </button>
                </div>
            </div>
            </div>
        </div>
    </>
    );
}
