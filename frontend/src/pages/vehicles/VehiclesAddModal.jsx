//VehiclesAddModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { validateVehicle } from "../../validators/Validator";
import { useVehicles } from "../../context/VehicleContext";

export default function VehiclesAddModal({
  show,
  onClose,
  vehicle = null,
  isEditing = false,
  onAdded,
}) {
  const { addVehicle, updateVehicle } = useVehicles();
  const [loading, setLoading] = useState(false);

  /** ✅ useMemo: يمنع إعادة إنشاء initialState عند كل render */
  const initialState = useMemo(
    () => ({
        name: "",
        license_plate: "",
        description: "",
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

    if (isEditing && vehicle) {
      setForm({
        id: vehicle.id,
        name: vehicle.name,
        license_plate: vehicle.license_plate || "",
        description: vehicle.description || "",
      });

    } else {
      setForm(initialState);
    }
  }, [show, isEditing, vehicle, initialState]);

  /** ✅ useCallback: لتثبيت الدالة وعدم إعادة إنشائها في كل render */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  /** ✅ handleSubmit محسّنة */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateVehicle(form);
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
      }

      setLoading(true);
      try {
        const action = isEditing
          ? updateVehicle(vehicle.id, form)
          : addVehicle(form);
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
    [form, isEditing, vehicle, addVehicle, updateVehicle, onAdded, onClose]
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
              {isEditing ? "✏️ Modifier vehicle" : "➕ Ajouter vehicle"}{" "}
              {vehicle && (
                <>
                  pour le vehicle{" "}
                  <span className="text-primary">#{vehicle.name}</span>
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
                    {/* Immatriculation */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Immatriculation :</label>
                        <input
                            type="text"
                            name="license_plate"
                            className={`form-control ${
                            formErrors.license_plate ? "is-invalid" : ""
                            }`}
                            value={form.license_plate}
                            onChange={handleChange}
                        />
                        {formErrors.license_plate && (
                            <div className="invalid-feedback">{formErrors.license_plate[0]}</div>
                        )}
                    </div>
                </div>
                <div className="row">
                    {/* Description */}
                    <div className="col-md-8 mb-3">
                        <label className="form-label">Description :</label>
                        <input
                            type="text"
                            name="description"
                            className={`form-control ${
                            formErrors.description ? "is-invalid" : ""
                            }`}
                            value={form.description}
                            onChange={handleChange}
                        />
                        {formErrors.description && (
                            <div className="invalid-feedback">{formErrors.description[0]}</div>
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
