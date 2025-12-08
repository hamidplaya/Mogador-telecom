//AdvanceModal.jsx
import { useEffect, useState } from "react";
import SelectProjectModal from "../projects/SelectProjectModal";
import SelectTechnicianModal from "../projects/tasks/SelectTechnicianModal";
import { validateAdvance } from "../../validators/Validator";
import { useAdvances } from "../../context/AdvancesContext";
import { ExpensesProvider } from "../../context/ExpensesContext";
import { TasksProvider } from "../../context/TasksContext";

export default function AdvanceModal({
    show,
    onClose,
    selectedAdvance = null,
    isEditing = false,
    onAdded,
}) {
    const { addAdvance, updateAdvance } = useAdvances();

    const initialState = {
        id: null,
        technician_id: "",
        project_id: "",
        amount_given: "",
        note: "",
        date: new Date().toISOString().slice(0, 10),
    };
    const [form, setForm] = useState(initialState);
    const [formErrors, setFormErrors] = useState({});
    const [feedback, setFeedback] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);

    const [showSelectTechnicianModal, setShowSelectTechnicianModal] = useState(false);
    const [selectedTechnician, setSelectedTechnician] = useState(null);

    useEffect(() => {
        if (!show) return;

        if (isEditing && selectedAdvance) {
        // 👉 Mode EDIT (تعديل مهمة واحدة)
        setForm({
            id: selectedAdvance.id,
            project_id: selectedAdvance.project_id || "",
            technician_id: selectedAdvance.technician_id || "",
            note: selectedAdvance.note || "",
            amount_given: selectedAdvance.amount_given || 0,
            date:
            selectedAdvance.date?.slice(0, 10) ||
            new Date().toISOString().slice(0, 10),
        });

        setSelectedTechnician(selectedAdvance.technician || null);
        setFeedback({ type: "", message: "" });
        setFormErrors({});
        } else {
            // 👉 Mode ADD (إضافة عدة مهام)
            setForm({ ...initialState });
            setSelectedTechnician(null);
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        }
    }, [show, isEditing, selectedAdvance]);

    /* handle Change  */
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };
    // --------------------- SUBMIT (ADD OR UPDATE) ---------------------
      const handleSubmitAll = async (e) => {

        e.preventDefault();
        const validationErrors = validateAdvance(form);
        if (Object.keys(validationErrors).length > 0) {
            setFormErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            let response;
            if (isEditing) {
                response = await updateAdvance(form.id, form);
            } else {
                response = await addAdvance(form);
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
                    {isEditing ? "✏️ Modifier une avance" : "➕ Ajouter une avance"}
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
                    {/* Date */}
                    <div className="mb-2">
                    <label className="form-label">Date</label>
                    <input
                        type="date"
                        name="date"
                        className={`form-control ${
                        formErrors.date ? "is-invalid" : ""
                        }`}
                        value={form.date}
                        onChange={handleChange}
                    />
                    {formErrors.date && (
                        <div className="invalid-feedback">
                        {formErrors.date}
                        </div>
                    )}
                    </div>

                    {/* Technician */}
                    <div className="mb-2">
                    <label className="form-label">Technicien</label>
                    <div className="input-group">
                        <input
                        type="text"
                        readOnly
                        className={`form-control ${
                            formErrors.technician_id ? "is-invalid" : ""
                        }`}
                        value={selectedTechnician?.name || ""}
                        placeholder="Sélectionner un technicien"
                        />
                        <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => setShowSelectTechnicianModal(true)}
                        >
                        <i className="ik ik-search"></i>
                        </button>
                        {formErrors.technician_id && (
                        <div className="invalid-feedback d-block">
                            {formErrors.technician_id}
                        </div>
                        )}
                    </div>
                    </div>

                    {/* note */}
                    <div className="mb-2">
                    <label className="form-label">Note</label>
                    <textarea
                        name="note"
                        className={`form-control ${
                        formErrors.note ? "is-invalid" : ""
                        }`}
                        value={form.note}
                        onChange={handleChange}
                    ></textarea>
                    {formErrors.note && (
                        <div className="invalid-feedback">
                        {formErrors.note}
                        </div>
                    )}
                    </div>

                    {/* Amount given */}
                    <div className="row">
                    <div className="col-md-4 mb-2">
                        <label className="form-label">Montant donné</label>
                        <input
                            type="number"
                            name="amount_given"
                            className={`form-control ${
                                formErrors.amount_given ? "is-invalid" : ""
                            }`}
                            value={form.amount_given}
                            onChange={handleChange}
                        />
                        {formErrors.amount_given && (
                        <div className="invalid-feedback">
                            {formErrors.amount_given}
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

            {/* Select Technician Modals */}
            {showSelectTechnicianModal && (
              <TasksProvider>
                <SelectTechnicianModal
                    show={showSelectTechnicianModal}
                    onClose={() => setShowSelectTechnicianModal(false)}
                    onSelect={(tech) => {
                    setSelectedTechnician(tech);
                    setForm((prev) => ({ ...prev, technician_id: tech.id }));
                    setShowSelectTechnicianModal(false);
                    }}
                />
              </TasksProvider>
            )}
    </>
    );
}
