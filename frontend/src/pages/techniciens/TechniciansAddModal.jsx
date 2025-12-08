//TechniciansAddModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { validateTechnician } from "../../validators/Validator";
import { useTechniciens } from "../../context/TechnicienContext.";

export default function TechniciansAddModal({
  show,
  onClose,
  technician = null,
  isEditing = false,
  onAdded,
}) {
  const { addTechnicien, updateTechnicien } = useTechniciens();
  const [loading, setLoading] = useState(false);

  /** ✅ useMemo: يمنع إعادة إنشاء initialState عند كل render */
  const initialState = useMemo(
    () => ({
        name: "",
        type_level: "",
        email: "",
        phone: "",
        address: ""
    }),
    []
  );

  const [form, setForm] = useState(initialState);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  /** ✅ useEffect: Initialise form فقط عند فتح المودال */
  useEffect(() => {
    if (!show) return;

    setFormErrors({});
    setFeedback({ type: "", message: "" });

    if (isEditing && technician) {
        console.log("technician",technician)
      setForm({
        id: technician.id,
        name: technician.name,
        type_level: technician.type_level || "",
        email: technician.email || "",
        phone: technician.phone || "",
        address: technician.address || "",
      });
      console.log("form",form)
    } else {
      setForm(initialState);
    }
  }, [show, isEditing, technician, initialState]);

  /** ✅ useCallback: لتثبيت الدالة وعدم إعادة إنشائها في كل render */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  /** ✅ handleSubmit محسّنة */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateTechnician(form);
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
      }

      setLoading(true);
      try {
        const action = isEditing
          ? updateTechnicien(technician.id, form)
          : addTechnicien(form);
        const response = await action;

        if (response.errors) {
            setFeedback({ type: "danger", message: response.errors });
        } else if (response.message) {
            setFeedback({ type: "success", message: response.message });
            onAdded?.(response.message);
            onClose();
        }
      } catch (error) {
        setFeedback({
          type: "danger",
          message: error.response?.data?.message || "Erreur inconnue",
        });
      } finally {
        setLoading(false);
      }
    },
    [form, isEditing, technician, addTechnicien, updateTechnicien, onAdded, onClose]
  );

  /** 🚫 لا تعرض المودال إن لم يكن show = true */
  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content shadow-lg border-0">
          {/* 🧭 Header */}
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              {isEditing ? "✏️ Modifier technicien" : "➕ Ajouter technicien"}{" "}
              {technician && (
                <>
                  pour le technicien{" "}
                  <span className="text-primary">#{technician.name}</span>
                </>
              )}
            </h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          {/* 📋 Body */}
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

            <form onSubmit={handleSubmit}>
              <div className="row">
                    {/* Nom */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Nom :</label>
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
                            <div className="invalid-feedback">{formErrors.name[0]}</div>
                        )}
                    </div>
                    {/* Type */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Type :</label>
                            <select
                                name="type_level"
                                value={form.type_level}
                                onChange={handleChange}
                                className={`form-control ${
                                    formErrors.type_level ? "is-invalid" : ""
                                }`}

                            >
                            <option value={""}></option>
                            <option value={"junior"}>Junior</option>
                            <option value={"mid"}>mid</option>
                            <option value={"senior"}>Senior</option>
                        </select>
                        {formErrors.type_level && (
                            <div className="invalid-feedback">{formErrors.type_level[0]}</div>
                        )}
                    </div>


              </div>

              <div className="row">
                    {/* Téléphone */}
                    <div className="col-md-6 mb-3">
                        <label className="form-label">Téléphone :</label>
                        <input
                            type="text"
                            name="phone"
                            className={`form-control ${
                            formErrors.phone ? "is-invalid" : ""
                            }`}
                            value={form.phone}
                            onChange={handleChange}
                        />
                        {formErrors.phone && (
                            <div className="invalid-feedback">
                            {formErrors.phone[0]}
                            </div>
                        )}
                    </div>
                    {/* Email */}
                    <div className="col-md-4 mb-3">
                        <label className="form-label">Email :</label>
                        <input
                            type="email"
                            name="email"
                            className={`form-control ${
                            formErrors.email ? "is-invalid" : ""
                            }`}
                            value={form.email}
                            onChange={handleChange}
                        />
                        {formErrors.email && (
                            <div className="invalid-feedback">{formErrors.email[0]}</div>
                        )}
                    </div>
              </div>
              {/* Adresse */}
                    <div className="col-md-6 mb-3">
                        <label className="form-label">Adresse :</label>
                        <input
                            type="text"
                            name="address"
                            className={`form-control ${
                            formErrors.address ? "is-invalid" : ""
                            }`}
                            value={form.address}
                            onChange={handleChange}
                        />
                        {formErrors.address && (
                            <div className="invalid-feedback">
                            {formErrors.address[0]}
                            </div>
                        )}
                    </div>
            </form>
          </div>

          {/* 🔘 Footer */}
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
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
  );
}
