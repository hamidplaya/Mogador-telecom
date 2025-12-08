//PaymentTransactionModal.jsx
import { useEffect, useState } from "react";
import { useTransactions } from "../../context/TransactionContext";
import { validateTransaction } from "../../validators/Validator";
import { BankAccountsProvider } from "../../context/BankAccountContext";
import SelectBankModal from "../bankaccount/SelectBankModal";

export default function PaymentTransactionModal({ show, onClose, payment, onSaved ,isEditing=null,selectedTransation}) {

  const { addTransaction,updateTransaction } = useTransactions();


  const [showSelectBankModal, setShowSelectBankModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);

  const initialState = {
        id: null,
        bank_account_id: "",
        transaction_date: new Date().toISOString().slice(0, 10),
        amount: 0,
        type: "credit",
        description: "",
        payment_id: 0,
  };

  const [form, setForm] = useState(initialState);

  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // 🔧 Helper: convert "2025-11-26T00:00:00.000000Z" -> "2025-11-26"
    const toDateInput = (value) => {
    if (!value) return new Date().toISOString().slice(0, 10);
    // إذا جا Object Date
    if (value instanceof Date) {
        return value.toISOString().slice(0, 10);
    }
    // إذا كانت سترينغ طويلة من نوع "2025-11-26T..."
    return value.toString().slice(0, 10);
    };
    useEffect(() => {
        if (!show || !payment) return;

        if (isEditing && selectedTransation) {

            // 🟡 MODE EDIT
            setForm({
                id: selectedTransation.id,                       // 👈 مهم جداً
                bank_account_id: selectedTransation.bank_account_id || "",
                transaction_date: toDateInput(selectedTransation.transaction_date) || new Date().toISOString().slice(0, 10),
                amount: selectedTransation.amount || 0,
                type: selectedTransation.type || "credit",
                description: selectedTransation.description || "",
                payment_id: selectedTransation.payment_id || payment.id || 0,
            });

            setSelectedBank(selectedTransation.bank_account || selectedTransation.bankAccount || null);
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        } else {
            // 🟢 MODE ADD
            setForm({
            ...initialState,
                bank_account_id: payment.bank_account_id || "",
                transaction_date: toDateInput(payment.payment_date) || new Date().toISOString().slice(0, 10),
                amount: payment.amount || 0,
                type: "credit",
                description: `Paiement facture ${payment?.invoice?.number || ""}`,
                payment_id: payment.id || 0,
            });
            setSelectedBank(null);
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        }
    }, [show, isEditing, selectedTransation, payment]);
  /* handle change */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateTransaction(form);
    if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
    }

    setLoading(true);
    try {
        let response;
        if (isEditing) {
            response = await updateTransaction(form.id, form);
        } else {
            response = await addTransaction(form);
        }

        if (response.errors) {
            setFeedback({
                type: "danger",
                message: response.errors || "Erreur inconnue",
            });
        } else {
            setFeedback({
                type: "success",
                message: isEditing
                ? "Transaction bancaire modifiée avec succès ✔️"
                : "Transaction bancaire ajoutée avec succès ✔️",
            });
            onSaved(response.message);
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

  if (!show || !payment) return null;

  return (
    <>
        <div className="modal show d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
            <div className="modal-content">
            <div className="modal-header">
                <h5 className="modal-title">
                Transaction banquaire - Paiement #{payment.id}
                </h5>
                <button type="button" className="close" onClick={onClose}>
                <span>&times;</span>
                </button>
            </div>

            <form onSubmit={handleSubmit}>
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

                    {/* Compte bancaire */}
                    <div className="mb-2">
                        <label className="form-label">Compte bancaire</label>
                        <div className="input-group">
                            <input
                                type="text"
                                readOnly
                                className={`form-control ${
                                    formErrors.bank_account_id ? "is-invalid" : ""
                                }`}
                                value={selectedBank?.name || ""}
                                placeholder="Sélectionner une banque"
                            />
                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                onClick={() => setShowSelectBankModal(true)}
                                >
                                <i className="ik ik-search"></i>
                            </button>
                            {formErrors.bank_account_id && (
                            <div className="invalid-feedback d-block">
                                {formErrors.bank_account_id}
                            </div>
                            )}
                        </div>
                    </div>
                    {/* Date de transaction */}
                    <div className="row">
                        <div className="col-md-4 mb-3">
                            <label className="form-label">Date transaction</label>
                            <input
                                type="date"
                                name="transaction_date"
                                className={`form-control ${
                                    formErrors.transaction_date ? "is-invalid" : ""
                                }`}
                                value={form.transaction_date}
                                onChange={handleChange}
                                required
                            />
                            {formErrors.transaction_date && (
                                <div className="invalid-feedback d-block">
                                    {formErrors.transaction_date}
                                </div>
                            )}
                        </div>
                        {/* Montant */}
                        <div className="col-md-4 mb-3">
                            <label className="form-label">Montant</label>
                            <input
                                type="number"
                                name="amount"
                                className={`form-control ${
                                    formErrors.amount ? "is-invalid" : ""
                                }`}
                                value={form.amount}
                                onChange={handleChange}
                                step="0.01"
                            />
                            {formErrors.amount && (
                                <div className="invalid-feedback d-block">
                                    {formErrors.amount}
                                </div>
                            )}
                        </div>
                        {/* Type */}
                        <div className="col-md-4 mb-3">
                            <label className="form-label">Type</label>
                            <select
                                name="type"
                                disabled
                                className={`form-control ${
                                    formErrors.type ? "is-invalid" : ""
                                }`}
                                value={form.type}
                                onChange={handleChange}
                            >
                                <option selected value="credit">Crédit (Entrée)</option>
                                <option value="debit">Débit (Sortie)</option>
                            </select>
                            {formErrors.type && (
                                <div className="invalid-feedback d-block">
                                    {formErrors.type}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            className={`form-control ${
                                formErrors.description ? "is-invalid" : ""
                            }`}
                            value={form.description}
                            onChange={handleChange}
                            rows="2"
                        />
                        {formErrors.description && (
                            <div className="invalid-feedback d-block">
                                {formErrors.description}
                            </div>
                        )}
                    </div>
                </div>

                <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Fermer
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Enregistrement..." : "Enregistrer la transaction"}
                    </button>
                </div>
            </form>
            </div>
        </div>
        </div>
        {/* Select Bank Modals */}
        {showSelectBankModal && (
            <BankAccountsProvider>
                <SelectBankModal
                    show={showSelectBankModal}
                    onClose={() => setShowSelectBankModal(false)}
                    onSelect={(bk) => {
                        setSelectedBank(bk);
                        setForm((prev) => ({ ...prev, bank_account_id: bk.id }));
                        setShowSelectBankModal(false);
                    }}
                />
            </BankAccountsProvider>
        )}
    </>
  );
}
