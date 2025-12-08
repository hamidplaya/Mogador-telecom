//EquipementsAddModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { validateEquipement } from "../../validators/Validator";
import { useEquipements } from "../../context/EquipementContext";

export default function EquipementsAddModal({
  show,
  onClose,
  equipement = null,
  isEditing = false,
  onAdded,
}) {
  const { addEquipement, updateEquipement } = useEquipements();
  const [loading, setLoading] = useState(false);

  /** ✅ useMemo: يمنع إعادة إنشاء initialState عند كل render */
  const initialState = useMemo(
    () => ({
        name: "",
        unit_cost: 0,
        quantity: 0,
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

    if (isEditing && equipement) {
      setForm({
        id: equipement.id,
        name: equipement.name,
        unit_cost: equipement.unit_cost || 0,
        quantity: equipement.quantity || 0,
      });

    } else {
      setForm(initialState);
    }
  }, [show, isEditing, equipement, initialState]);

  /** ✅ useCallback: لتثبيت الدالة وعدم إعادة إنشائها في كل render */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  /** ✅ handleSubmit محسّنة */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateEquipement(form);
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
      }

      setLoading(true);
      try {
        const action = isEditing
          ? updateEquipement(equipement.id, form)
          : addEquipement(form);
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
    [form, isEditing, equipement, addEquipement, updateEquipement, onAdded, onClose]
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
              {isEditing ? "✏️ Modifier equipement" : "➕ Ajouter equipement"}{" "}
              {equipement && (
                <>
                  pour l' equipement{" "}
                  <span className="text-primary">#{equipement.name}</span>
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
                    {/* Coût unitaire */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Coût unitaire :</label>
                        <input
                            type="number"
                            name="unit_cost"
                            className={`form-control ${
                            formErrors.unit_cost ? "is-invalid" : ""
                            }`}
                            value={form.unit_cost}
                            onChange={handleChange}
                        />
                        {formErrors.unit_cost && (
                            <div className="invalid-feedback">{formErrors.unit_cost[0]}</div>
                        )}
                    </div>

                </div>
                {/* Quantité */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Quantité :</label>
                        <input
                            type="number"
                            name="quantity"
                            className={`form-control ${
                            formErrors.quantity ? "is-invalid" : ""
                            }`}
                            value={form.quantity}
                            onChange={handleChange}
                        />
                        {formErrors.quantity && (
                            <div className="invalid-feedback">{formErrors.quantity[0]}</div>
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
