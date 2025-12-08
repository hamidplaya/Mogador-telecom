//ProjectAddModal.jsx
import { useState, useEffect } from "react";
import { validateProject } from "../../validators/Validator";
import { useProjects } from "../../context/ProjectsContext";

export default function ProjectAddModal({
  show,
  onClose,
  client = null,
  project = null,
  isEditing = false,
  onAdded,
}) {
  const { addProject, updateProject } = useProjects();
  const [loading, setLoading] = useState(false);


  const initialState = {
    name: "",
    start_date : "",
    end_date: "",
    client_id: "",
    description: "",
  };

  const [form, setForm] = useState(initialState);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  /** Populate form */
  useEffect(() => {
    if (show) {
      if (isEditing && project) {
        setForm({
            name: project.name || "",
            start_date: project.start_date || "",
            end_date: project.end_date || "",
            client_id: project.client_id || "",
            description: project.description || "",
        });
      } else {
        setForm({ ...initialState, client_id: client?.id || "" });
      }
      setFormErrors({});
      setFeedback({ type: "", message: "" });
    }
  }, [show, isEditing, project, client]);

  /** Handle change */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /** Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProject(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const response = isEditing
        ? await updateProject(project.id, form)
        : await addProject({ ...form, client_id: client.id });

      if (response.errors) {
        setFeedback({ type: "danger", message: response.errors });
      } else {
        setFeedback({ type: "success", message: response.message });
        onAdded(response.message);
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
  };

  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">

            <div className="modal-header bg-primary text-white rounded-top-4">
            <h5 className="modal-title fw-bold">
                {isEditing ? "✏️ Modifier Project" : "➕ Ajouter Project"}{" "}
                {client && (
                  <>
                    pour le Client{" "}
                    <span className="text-danger">#{client.name}</span>
                  </>
                )}
              </h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            <div className="modal-body">
              {feedback.message && (
                <div
                  className={`alert alert-${feedback.type}`}
                  dangerouslySetInnerHTML={{ __html: feedback.message }}
                />
              )}
              <div className="row">
                {/* Client */}
                <div className="mb-2">
                    <label className="form-label">Client</label>
                    <input
                    type="text"
                    name="client_name"
                    className={`form-control ${
                        formErrors.client_id ? "is-invalid" : ""
                    }`}
                    value= {isEditing ? project.client.name : client.name}
                    disabled
                    />
                    {formErrors.client_id && <p className="text-danger">{formErrors.client_id[0]}</p>}
                </div>
                {/* Nom de project */}
                <div className="mb-2">
                    <label className="form-label">Nom de projet</label>
                    <input
                    type="text"
                    name="name"
                    className={`form-control ${
                        formErrors.name ? "is-invalid" : ""
                    }`}
                    value= {form.name}
                    onChange={handleChange}
                    />
                    {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                </div>
              </div>
              <div className="row">
                {/* Description */}
                <div className="col-md-8 mb-2">
                    <label className="form-label">Description</label>
                    <textarea
                    name="description"
                    className={`form-control ${
                        formErrors.description ? "is-invalid" : ""
                    }`}
                    value={form.description}
                    onChange={handleChange}
                    ></textarea>
                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                </div>

              </div>

                <div className="row">
                        {/* Date de début */}
                        <div className="col-md-6 mb-2">
                            <label className="form-label">Date de début</label>
                            <input
                                type="date"
                                name="start_date"
                                className={`form-control ${
                                    formErrors.client_id ? "is-invalid" : ""
                                }`}
                                value={form.start_date}
                                onChange={handleChange}
                            />
                            {formErrors.start_date && <p className="text-danger">{formErrors.start_date[0]}</p>}
                        </div>
                        {/* Date de fin */}
                        <div className="col-md-6 mb-2">
                            <label className="form-label">Date fin</label>
                            <input
                                type="date"
                                name="end_date"
                                className={`form-control ${
                                    formErrors.client_id ? "is-invalid" : ""
                                }`}
                                value={form.end_date}
                                onChange={handleChange}
                            />
                            {formErrors.end_date && <p className="text-danger">{formErrors.end_date[0]}</p>}
                        </div>
                </div>

            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                Annuler
              </button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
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
