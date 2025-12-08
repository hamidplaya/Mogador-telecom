//DevisAddModal.jsx
import { useState, useEffect } from "react";
import { useDevis } from "../../context/DevisContext";
import SelectedClientModal from "../projects/SelectedClientModal";
import { validateDevis } from "../../validators/Validator";
import { ProjectsProvider } from "../../context/ProjectsContext";
import SelectedProjectModal from "./SelectedProjectModal";

export default function DevisAddModal({
  show,
  onClose,
  devis = null,
  isEditing = false,
  onAdded,
}) {
  const { addDevis, updateDevis,getLatestDevisNumber  } = useDevis();
  const [loading, setLoading] = useState(false);

  const [showSelectClientModal, setShowSelectClientModal] = useState(false);
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const initialState = {
    number: "",
    date : "",
    expiration_date: "",
    expiration_days: 15,
    client_id: "",
    project_id: "",
    name: "",
    description: "",
    tva_rate: "20",
  };

  // عند فتح الـ modal (useEffect)
  useEffect(() => {
        if (show && !isEditing) {
            const fetchNumber = async () => {
                try {
                    const number = await getLatestDevisNumber(); // async call
                    setForm(prev => ({ ...prev, number: number || "DEV-001" }));
                } catch (err) {
                    console.error(err);
                    setForm(prev => ({ ...prev, number: "DEV-001" }));
                }
            };
            fetchNumber();
            setSelectedClient(null);
            setFormErrors({});
            setFeedback({ type: "", message: "" });
        }
  }, [show, isEditing, getLatestDevisNumber]);

  const [form, setForm] = useState(initialState);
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

  /** Populate form */
  useEffect(() => {
        if (show) {
            if (isEditing && devis) {
                const days = diffDays(devis.date, devis.expiration_date);

                setForm({
                    id: devis.id,
                    number: devis.number || "",
                    date: devis.date || "",
                    expiration_date: devis.expiration_date || "",
                    expiration_days: days,
                    client_id: devis.project.client.id || "",
                    project_id: devis.project.id || "",
                    name: devis.project.name || "",
                    description: devis.description || "",
                    tva_rate: devis.tva_rate || "",
                });
                setSelectedClient(devis.project.client || null);
            } else {
                setSelectedClient(null);
            }
            setFormErrors({});
            setFeedback({ type: "", message: "" });
        }
  }, [show, isEditing, devis]);

  /** Handle Input Change */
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
  /** Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateDevis(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const response = isEditing
        ? await updateDevis(devis.id, form)
        : await addDevis(form);
        //: await addDevis({ ...form, client_id: project.id });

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
            <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
              <h5 className="modal-title fw-bold">
                {isEditing ? "✏️ Modifier Devis" : "➕ Ajouter Devis"}{" "}
                {selectedClient && (
                  <>
                    pour le Client{" "}
                    <span className="text-primary">#{selectedClient.name}</span>
                  </>
                )}
              </h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>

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
              <div className="row">
               {/* client */}
               <div className="mb-2">
                    <label className="form-label">Client</label>
                    <div className="input-group">
                    <input
                        type="text"
                        readOnly
                        className={`form-control ${
                            formErrors.client_id ? "is-invalid" : ""
                        }`}
                        value={selectedClient?.name || ""}
                        placeholder="Sélectionner un Client"
                    />
                    <button
                        className="btn btn-outline-primary"
                        type="button"
                        onClick={() => setShowSelectClientModal(true)}
                    >
                        <i className="ik ik-search"></i>
                    </button>
                    {formErrors.client_id && <p className="text-danger">{formErrors.client_id[0]}</p>}
                    </div>
               </div>
               {/* Input Nom de Projet يظهر فقط بعد اختيار Client */}
               {selectedClient?.id && (
                    <>
                        {/* Projects */}
                        <div className="mb-2">
                                <label className="form-label">Sélectionner le project</label>
                                <div className="input-group">
                                <input
                                    type="text"
                                    readOnly
                                    className={`form-control ${
                                        formErrors.name ? "is-invalid" : ""
                                    }`}
                                    value={form.name || ""}
                                    placeholder="Sélectionner le project"
                                />
                                <button
                                    className="btn btn-outline-primary"
                                    type="button"
                                    onClick={() => setShowSelectProjectModal(true)}
                                >
                                    <i className="ik ik-search"></i>
                                </button>
                                {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                </div>
                        </div>
                    </>
                )}
               </div>
               <div className="row">
                    {/* Numéro */}
                    <div className="col-md-8 mb-2">
                            {/*<label className="form-label">Numéro</label>*/}
                            <label className="form-label fw-semibold d-flex justify-content-between align-items-center">
                                <span>Numéro :</span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={async () => {
                                        try {
                                        const number = await getLatestDevisNumber();
                                            setForm(prev => ({ ...prev, number: number || "DEV-001" }));
                                        } catch (err) {
                                            setForm(prev => ({ ...prev, number: "DEV-001" }));
                                        }
                                    }}
                                >
                                    <i className="ik ik-hash me-1"></i> Générer
                                </button>
                            </label>
                        <div className="input-group">
                            <input
                                type="text"
                                name="number"
                                className={`form-control ${
                                    formErrors.number ? "is-invalid" : ""
                                }`}
                                value={form.number}
                                onChange={handleChange}
                            />
                            {formErrors.number && <p className="text-danger">{formErrors.number[0]}</p>}
                        </div>
                    </div>
                    {/* Tva */}
                    <div className="col-md-4 mb-2">
                        <label className="form-label">Tva:</label>
                        <div className="input-group">
                            <input
                                type="text"
                                name="tva_rate"
                                className={`form-control ${
                                    formErrors.tva_rate ? "is-invalid" : ""
                                }`}
                                value={form.tva_rate}
                                onChange={handleChange}
                            />
                            {formErrors.tva_rate && <p className="text-danger">{formErrors.tva_rate[0]}</p>}
                        </div>
                    </div>
               </div>

                <div className="row">
                    {/* Date */}
                    <div className="col-md-4 mb-2">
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
                        {formErrors.date && <p className="text-danger">{formErrors.date[0]}</p>}
                    </div>
                    {/* Nombre de jours */}
                    <div className="col-md-4 mb-2">
                        <label className="form-label">Nombre de jours</label>
                        <input
                            type="number"
                            name="expiration_days"
                            className="form-control"
                            value={form.expiration_days}
                            onChange={handleChange}
                            min="0"
                        />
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
              </div>
              {/* Description */}
              <div className="mb-2">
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

      {/* Select Client Modal */}
      <ProjectsProvider>
        <SelectedClientModal
            show={showSelectClientModal}
            onClose={() => setShowSelectClientModal(false)}
            onSelect={(clt) => {
                setSelectedClient(clt);
                setForm((prev) => ({ ...prev, client_id: clt.id, project_id: "", name: "" }));
                setShowSelectClientModal(false);
            }}
        />
      </ProjectsProvider>

            {/* Select Project Modal */}
        <SelectedProjectModal
            show={showSelectProjectModal}
            onClose={() => setShowSelectProjectModal(false)}
            onSelect={(prj) => {
            setSelectedProject(prj);
            setForm((prev) => ({ ...prev, project_id: prj.id, name: prj.name }));
            setShowSelectProjectModal(false);
            }}
            client={selectedClient}
        />

    </>
  );
}
