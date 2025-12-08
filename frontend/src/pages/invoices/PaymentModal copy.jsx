//PaymentModal.jsx
import { useEffect, useState } from "react";
import { usePayments } from "../../context/PaymentContext";
import { validatePayment } from "../../validators/Validator";

export default function PaymentModal({
        show,
        onClose,
        invoice,
        payment = null,
        isEditing = false,
        onAdded,
}) {
  const {
        addPayment,
        updatePayment
  } = usePayments();

  const initialState = {
    method: "cash",
    amount: "",
    payment_date: "",
    check_number: "",
    bank_name: "",
    bill_number: "",
    issue_date: "",
    due_date: "",
    transaction_number: "",
    card_number: "",
    notes: "",
  };

  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
        if (isEditing && payment) {
        setFormData({
            id: payment.id || "",
            invoice_id: payment.invoice_id,
            method: payment.method || "cash",
            amount: payment.amount || "",
            payment_date: payment.payment_date || "", // ✅ التصحيح هنا
            check_number: payment.cheque?.check_number || "",
            bank_name: payment.bank_name || payment.cheque?.bank_name || payment.bank?.bank_name || "",
            bill_number: payment.bill?.bill_number || "",
            issue_date:
            payment.issue_date ||
            payment.cheque?.issue_date ||
            payment.bill?.issue_date ||
            "",
            due_date:
            payment.due_date ||
            payment.cheque?.due_date ||
            payment.bill?.due_date ||
            "",
            transaction_number: payment.bank?.reference_number || "",
            card_number: payment.card_number || "",
            notes: payment.notes || "",
        });
        } else if (invoice) {
        setFormData({
            ...initialState,
            payment_date: new Date().toISOString().split("T")[0],
            invoice_id: invoice.id || "",
        });
        } else {
        setFormData(initialState);
        }
        setErrors({});
        setErrorMessage(null);
    }
    }, [show, isEditing, payment, invoice]);

  /* close */
  const handleClose = () => {
    setFormData(initialState);
    setErrors({});
    setErrorMessage(null);
    onClose?.();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validatePayment({ ...formData, invoice_id: invoice.id });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      let response;
      const payload = { ...formData, invoice_id: invoice.id };
      if (isEditing) {
            response = await updatePayment(payload.id, payload);
      } else {
            response = await addPayment(payload);
      }

      if (response.errors) {
            setErrors(response.errors);
      } else {
            handleClose();
            onAdded(response.message);
            onClose();
            setFormData(initialState);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || "Erreur lors de l'ajout");
    } finally {
      setLoading(false);
    }
  };

  if (!show || !invoice) return null;

  const renderExtraFields = () => {
    switch (formData.method) {
      case "check":
        return (
          <div className="card p-3 mb-3 bg-light">
            <h6>Informations Chèque</h6>
            <div className="row g-3">
              <FormRow label="Numéro du chèque" name="check_number" value={formData.check_number} onChange={handleChange} error={errors.check_number} col="6" />
              <FormRow label="Banque" name="bank_name" value={formData.bank_name} onChange={handleChange} error={errors.bank_name} col="6" />
              <FormRow type="date" label="Date d'émission" name="issue_date" value={formData.issue_date} onChange={handleChange} error={errors.issue_date} col="6" />
              <FormRow type="date" label="Date d'échéance" name="due_date" value={formData.due_date} onChange={handleChange} error={errors.due_date} col="6" />
            </div>
          </div>
        );
      case "bill":
        return (
          <div className="card p-3 mb-3 bg-light">
            <h6>Informations Bill/Kombyala</h6>
            <div className="row g-3">
              <FormRow label="Numéro du Bill" name="bill_number" value={formData.bill_number} onChange={handleChange} error={errors.bill_number} col="6" />
              <FormRow type="date" label="Date d'émission" name="issue_date" value={formData.issue_date} onChange={handleChange} error={errors.issue_date} col="6" />
              <FormRow type="date" label="Date d'échéance" name="due_date" value={formData.due_date} onChange={handleChange} error={errors.due_date} col="6" />
            </div>
          </div>
        );
      case "bank":
        return (
          <div className="card p-3 mb-3 bg-light">
            <h6>Informations Bank</h6>
            <div className="row g-3">
              <FormRow label="Numéro de transaction" name="transaction_number" value={formData.transaction_number} onChange={handleChange} error={errors.transaction_number} col="6" />
              <FormRow label="Banque" name="bank_name" value={formData.bank_name} onChange={handleChange} error={errors.bank_name} col="6" />
              <FormRow type="date" label="Date de transfert" name="transfer_date" value={formData.transfer_date} onChange={handleChange} error={errors.transfer_date} col="6" />
            </div>
          </div>
        );
      case "card":
        return (
          <div className="card p-3 mb-3 bg-light">
            <h6>Informations Carte</h6>
            <div className="row g-3">
              <FormRow label="Numéro de carte" name="card_number" value={formData.card_number} onChange={handleChange} error={errors.card_number} col="6" />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
            {/* Header */}
            <div className="modal-header bg-primary text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                <i className="ik ik-file-text me-2"></i> Ajouter un paiement pour Facture #{invoice.number}
                </h5>
                <button
                type="button"
                className="btn-close btn-close-white"
                onClick={handleClose}
                />
            </div>
          <form onSubmit={handleSubmit}>

            <div className="modal-body">
              {errorMessage && <p className="text-danger">{errorMessage}</p>}

              <div className="alert alert-info">
                Montant total facture: <strong>{isEditing ?payment.invoice?.total_amount|| 0:invoice?.total_amount|| 0}</strong> <br />
                Déjà payé: <strong>{isEditing ?payment.invoice?.payments_sum_amount|| 0:invoice?.payments_sum_amount || 0}</strong> <br />
                Restant: <strong>{isEditing ?(payment.invoice?.total_amount|| 0 - (payment.invoice?.payments_sum_amount || 0)):(invoice.total_amount|| 0 - (invoice.payments_sum_amount || 0))}</strong>
              </div>

              <div className="row g-3 mb-3">
                <FormRow type="select" label="Méthode de paiement" name="method" value={formData.method} onChange={handleChange} error={errors.method} col="6" options={[
                  { value: "cash", label: "Cash" },
                  { value: "check", label: "Chèque" },
                  { value: "bill", label: "Bill/Kombyala" },
                  { value: "bank", label: "Bank" },
                  { value: "card", label: "Card" },
                ]} />
                <FormRow type="number" label="Montant" name="amount" value={formData.amount} onChange={handleChange} error={errors.amount} col="6" />
                <FormRow type="date" label="Date de paiement" name="payment_date" value={formData.payment_date} onChange={handleChange} error={errors.payment_date} col="6" />
              </div>

              {renderExtraFields()}

              <div className="form-group">
                <label>Notes</label>
                <textarea className="form-control" name="notes" value={formData.notes} onChange={handleChange} />
                {errors.notes && <div className="text-danger">{errors.notes[0]}</div>}
              </div>
            </div>

            <div className="modal-footer">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? "Enregistrement..." : isEditing ? "Mettre à jour" : "Ajouter Paiement"}
                </button>
              <button type="button" className="btn btn-secondary" onClick={handleClose}>Annuler</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/** -------------------- FormRow -------------------- */
function FormRow({ label, name, value, onChange, error, type = "text", col = "12", options = [] }) {
  if (type === "select") {
    return (
      <div className={`form-group col-md-${col}`}>
        <label>{label}</label>
        <select className="form-control" name={name} value={value} onChange={onChange}>
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        {error && <div className="text-danger">{error[0]}</div>}
      </div>
    );
  }
  return (
    <div className={`form-group col-md-${col}`}>
      <label>{label}</label>
      <input type={type} className="form-control" name={name} value={value || ""} onChange={onChange} />
      {error && <div className="text-danger">{error[0]}</div>}
    </div>
  );
}
