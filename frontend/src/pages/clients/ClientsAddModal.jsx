//ClientsAddModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { validateClient } from "../../validators/Validator";
import { useClients } from "../../context/ClientContext";

export default function ClientsAddModal({
  show,
  onClose,
  client = null,
  isEditing = false,
  onAdded,
}) {
  const { addClient, updateClient } = useClients();
  const [loading, setLoading] = useState(false);

  /** ✅ useMemo: يمنع إعادة إنشاء initialState عند كل render */
  const initialState = useMemo(
    () => ({
      name: "",
      email: "",
      phone: "",
      address: "",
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

    if (isEditing && client) {
      setForm({
        id: client.id,
        name: client.name || "",
        email: client.email || "",
        phone: client.phone || "",
        address: client.address || "",
      });
    } else {
      setForm(initialState);
    }
  }, [show, isEditing, client, initialState]);

  /** ✅ useCallback: لتثبيت الدالة وعدم إعادة إنشائها في كل render */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  /** ✅ handleSubmit محسّنة */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateClient(form);
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
      }

      setLoading(true);
      try {
        const action = isEditing
          ? updateClient(client.id, form)
          : addClient(form);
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
    [form, isEditing, client, addClient, updateClient, onAdded, onClose]
  );

  /** 🚫 لا تعرض المودال إن لم يكن show = true */
  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          {/* 🧭 Header */}
          <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
              {isEditing ? "✏️ Modifier Client" : "➕ Ajouter Client"}{" "}
              {client && (
                <>
                  pour le Client{" "}
                  <span className="text-primary">#{client.name}</span>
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
