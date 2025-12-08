//PurchaseOrderAddModal.jsx
import { useState, useEffect } from "react";
import SelectedClientModal from "../projects/SelectedClientModal";
import { validatePurchaseOrder } from "../../validators/Validator";
import { ProjectsProvider } from "../../context/ProjectsContext";
import { usePurchaseOrders } from "../../context/PurchaseOrdersContext";
import SelectedProjectModal from "../devis/SelectedProjectModal";
import { DevisProvider } from "../../context/DevisContext";

export default function PurchaseOrderAddModal({
  show,
  onClose,
  purchaseorder = null,
  isEditing = false,
  onAdded,
}) {
  const { addPurchaseOrder, updatePurchaseOrder,getLatestPurchaseOrderNumber  } = usePurchaseOrders();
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
                    const number = await getLatestPurchaseOrderNumber(); // async call
                    setForm(prev => ({ ...prev, number: number || "BC-001" }));
                } catch (err) {
                    console.error(err);
                    setForm(prev => ({ ...prev, number: "BC-001" }));
                }
            };
            fetchNumber();
            setSelectedClient(null);
            setFormErrors({});
            setFeedback({ type: "", message: "" });
        }
  }, [show, isEditing, getLatestPurchaseOrderNumber]);

  const [form, setForm] = useState(initialState);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });


  /** Populate form */
  useEffect(() => {
        if (show) {
            if (isEditing && purchaseorder) {

                setForm({
                    id: purchaseorder.id,
                    number: purchaseorder.number || "",
                    date: purchaseorder.date || "",
                    client_id: purchaseorder.project.client.id || "",
                    project_id: purchaseorder.project.id || "",
                    name: purchaseorder.project.name || "",
                    description: purchaseorder.description || "",
                    tva_rate: purchaseorder.tva_rate || "",
                });
                setSelectedClient(purchaseorder.project.client || null);
            } else {
                setSelectedClient(null);
            }
            setFormErrors({});
            setFeedback({ type: "", message: "" });
        }
  }, [show, isEditing, purchaseorder]);

  /** Handle Input Change */
  const handleChange = (e) => {
        const { name, value } = e.target;
        let updatedForm = { ...form, [name]: value };

        setForm(updatedForm);
  };
  /** Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validatePurchaseOrder(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const response = isEditing
        ? await updatePurchaseOrder(purchaseorder.id, form)
        : await addPurchaseOrder(form);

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
                {isEditing ? "✏️ Modifier Bon de commande" : "➕ Ajouter Bon de commande"}{" "}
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
                                        const number = await getLatestPurchaseOrderNumber();
                                            setForm(prev => ({ ...prev, number: number || "BC-001" }));
                                        } catch (err) {
                                            setForm(prev => ({ ...prev, number: "BC-001" }));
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
        <DevisProvider>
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
        </DevisProvider>
    </>
  );
}
