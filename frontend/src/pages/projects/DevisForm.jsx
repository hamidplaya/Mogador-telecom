import { useEffect, useState } from "react";
import { useProjects } from "../../context/ProjectsContext";
import { validateDevis } from "../../validators/Validator";

export default function DevisForm({ projectId, clientId, projectName, onClose }) {
  const { addDevis, refreshProjects,getLatestDevisNumber } = useProjects();
  const [form, setForm] = useState({
    number: "",
    date: "",
    expiration_date: "",
    expiration_days: 15,
    tva_rate: 20,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });


  /** Calculate difference in days between two dates */

  const diffDays = (start, end) => {
        if (!start || !end) return 15; // default
        const d1 = new Date(start);
        const d2 = new Date(end);
        if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 15;
        const diffMs = d2.getTime() - d1.getTime();
        const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
        return days;
  };
  /** Calculate Expiration Date */
  const calculateExpirationDate = (baseDate, days) => {
        if (!baseDate) return "";
        const d = new Date(baseDate);
        if (Number.isNaN(d.getTime())) return "";
        const nbDays = parseInt(days ?? 0, 10);
        if (Number.isNaN(nbDays)) return "";
        d.setDate(d.getDate() + nbDays);
        return d.toISOString().slice(0, 10); // YYYY-MM-DD
  };

  /*const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };*/
  const handleChange = (e) => {
        const { name, value } = e.target;
        let updatedForm = { ...form, [name]: value };

        // 1) لو تغيّرات date أو expiration_days → نحسب expiration_date
        if (name === "date" || name === "expiration_days") {
            updatedForm.expiration_date = calculateExpirationDate(
            name === "date" ? value : updatedForm.date,
            name === "expiration_days" ? value : updatedForm.expiration_days
            );
        }

        // 2) لو تغيّرت expiration_date يدويًا → نحسب expiration_days من الفرق
        if (name === "expiration_date") {
            updatedForm.expiration_days = diffDays(updatedForm.date, value);
        }

        setForm(updatedForm);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = {
      ...form,
      project_id: projectId,
      client_id: clientId,
      name: projectName,
    };
    const validationErrors = validateDevis(dataToSend);
    if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
    }
    setLoading(true);

    const { message, errors: apiErrors } = await addDevis(dataToSend);
    if (apiErrors) {
      setErrors(apiErrors);
      setFeedback({ type: "danger", message: apiErrors });
    } else {
      setFeedback({ type: "success", message: message });
      setErrors({});
      refreshProjects();
      onClose();
    }
    setLoading(false);
  };

  // ✅ الرقم التسلسلي الجديد حسب آخر Devis
  useEffect(() => {
    const fetchLatestNumber = async () => {
      try {
        const number = await getLatestDevisNumber(); // async
        setForm((prev) => ({ ...prev, number }));
      } catch (err) {
        console.error(err);
        setForm((prev) => ({ ...prev, number: "DEV-001" })); // fallback
      }
    };
    fetchLatestNumber();
  }, [getLatestDevisNumber]);

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        {feedback.message && (
            <div className={`alert alert-${feedback.type}`}>
                {typeof feedback.message === "string"
                ? feedback.message
                : Array.isArray(feedback.message)
                ? feedback.message.join(", ")
                : Object.values(feedback.message)
                    .flat()
                    .join(", ")}
            </div>
        )}
        <div className="form-group">
          <label>Numéro</label>
          <input
            name="number"
            value={form.number}
            onChange={handleChange}
            className={`form-control ${
                formErrors.number ? "is-invalid" : ""
            }`}
          />
          {formErrors.number && (
            <p className="text-danger">{formErrors.number[0]}</p>
          )}
        </div>
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className={`form-control ${
                formErrors.date ? "is-invalid" : ""
            }`}
          />
          {formErrors.date && (
            <p className="text-danger">{formErrors.date[0]}</p>
          )}
        </div>
        {/* Nombre de jours */}
        <div className="col-md-4 mb-2">
            <label className="form-label">Nombre de jours</label>
            <input
                type="number"
                name="expiration_days"
                className={`form-control ${
                    formErrors.expiration_days ? "is-invalid" : ""
                }`}
                value={form.expiration_days}
                onChange={handleChange}
                min="0"
            />
            {formErrors.expiration_days && (
                <p className="text-danger">{formErrors.expiration_days[0]}</p>
            )}
        </div>
        {/* Expiration Date */}
        <div className="col-md-4 mb-2">
            <label className="form-label">Date d'expiration</label>
            <input
                type="date"
                name="expiration_date"
                className={`form-control ${
                    formErrors.expiration_date ? "is-invalid" : ""
                }`}
                value={form.expiration_date}
                onChange={handleChange}
            />
            {formErrors.expiration_date && (
            <p className="text-danger">{formErrors.expiration_date[0]}</p>
            )}
        </div>
        <div className="form-group">
          <label>TVA (%)</label>
          <input
            name="tva_rate"
            type="number"
            value={form.tva_rate}
            onChange={handleChange}
            className={`form-control ${
                formErrors.tva_rate ? "is-invalid" : ""
            }`}
          />
          {formErrors.tva_rate && (
            <p className="text-danger">{formErrors.tva_rate[0]}</p>
            )}
        </div>
      </div>
      <div className="modal-footer">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Création..." : "Créer"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Annuler
        </button>
      </div>
    </form>
  );
}
