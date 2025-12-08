//TechnicienTaskAdd.jsx

import { useState, useEffect } from "react";
import SelectProjectModal from "../projects/SelectProjectModal";
import SelectVehicleModal from "../projects/tasks/SelectVehicleModal";
import { validateProjectTask } from "../../validators/Validator";
import { useTasks } from "../../context/TasksContext";
import { ExpensesProvider } from "../../context/ExpensesContext";

export default function TechnicienTaskAdd({
  show,
  onClose,
  technicien = null,
  task = null,
  isEditing = false,
  onTaskAdded,
}) {
  const { addTask, updateTask } = useTasks();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [showSelectVehicleModal, setShowSelectVehicleModal] = useState(false);
  const [showSelectProjectModal, setShowSelectProjectModal] = useState(false);

  const initialForm = {
    technician_id: technicien?.id || "",
    project_id: "",
    vehicle_id: "",
    description: "",
    task_date: new Date().toISOString().split("T")[0],
    hours_worked: "",
    hourly_rate: "",
    total_cost: "",
  };
  const [form, setForm] = useState(initialForm);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // ✅ تعبئة البيانات عند الفتح
  useEffect(() => {
    if (!show) return;

    setFeedback(null);
    setFormErrors({});

    if (isEditing && task) {
      setForm({
        id: task.id,
        technician_id: task.technician_id,
        project_id: task.project_id,
        vehicle_id: task.task_vehicles?.[0]?.vehicle_id || "",
        description: task.description || "",
        task_date: task.task_date?.slice(0, 10) || new Date().toISOString().split("T")[0],
        hours_worked: task.hours_worked || "",
        hourly_rate: task.hourly_rate || "",
        total_cost: task.total_cost || "",
      });
      setSelectedProject(task.project || null);
      setSelectedVehicle(task.task_vehicles?.[0]?.vehicle || null);
    } else {
      setForm(initialForm);
      setSelectedProject(null);
      setSelectedVehicle(null);
    }
  }, [show, isEditing, task]);

  // 🧮 حساب تلقائي
  const handleChange = (e) => {
    const { name, value } = e.target;
    let updated = { ...form, [name]: value };

    const h = parseFloat(updated.hours_worked) || 0;
    const r = parseFloat(updated.hourly_rate) || 0;

    if (name === "hours_worked" && r > 0) {
      updated.total_cost = (h * r).toFixed(2);
    } else if (name === "hourly_rate" && h > 0) {
      updated.total_cost = (h * r).toFixed(2);
    } else if (name === "total_cost" && h > 0) {
      updated.hourly_rate = (value / h).toFixed(2);
    }

    setForm(updated);
  };

  // 🚀 إرسال
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateProjectTask(form);
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      const res = isEditing
        ? await updateTask(form.id, form)
        : await addTask({ ...form, technician_id: technicien.id });

      if (res.errors) {
        setFeedback({ type: "danger", message: res.errors });
      } else {
        setFeedback({ type: "success", message: res.message });
        setTimeout(() => {
          onTaskAdded(res.message);
          onClose();
        }, 800);
      }
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Erreur inattendue",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg">
            <div className="modal-header bg-light">
              <h5 className="modal-title">
                {isEditing ? "✏️ Modifier la tâche" : "➕ Nouvelle tâche"}{" "}
                {technicien && <span className="text-primary">({technicien.name})</span>}
              </h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {feedback && (
                  <div className={`alert alert-${feedback.type}`} role="alert">
                    {feedback.message}
                  </div>
                )}

                {/* 📅 Date */}
                <div className="mb-3">
                  <label className="form-label">Date de la tâche</label>
                  <input
                    type="date"
                    name="task_date"
                    value={form.task_date}
                    onChange={handleChange}
                    className={`form-control ${formErrors.task_date ? "is-invalid" : ""}`}
                  />
                  {formErrors.task_date && (
                    <div className="invalid-feedback">{formErrors.task_date}</div>
                  )}
                </div>

                {/* 🧱 Projet */}
                <div className="mb-3">
                  <label className="form-label">Projet</label>
                  <div className="input-group">
                    <input
                      type="text"
                      readOnly
                      className={`form-control ${formErrors.project_id ? "is-invalid" : ""}`}
                      value={selectedProject?.name || ""}
                      placeholder="Sélectionner un projet"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => setShowSelectProjectModal(true)}
                    >
                      <i className="ik ik-search"></i>
                    </button>
                  </div>
                  {formErrors.project_id && (
                    <div className="text-danger small">{formErrors.project_id}</div>
                  )}
                </div>

                {/* 🚗 Véhicule */}
                <div className="mb-3">
                  <label className="form-label">Véhicule</label>
                  <div className="input-group">
                    <input
                      type="text"
                      readOnly
                      className={`form-control ${formErrors.vehicle_id ? "is-invalid" : ""}`}
                      value={selectedVehicle?.name || ""}
                      placeholder="Sélectionner un véhicule"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => setShowSelectVehicleModal(true)}
                    >
                      <i className="ik ik-truck"></i>
                    </button>
                  </div>
                  {formErrors.vehicle_id && (
                    <div className="text-danger small">{formErrors.vehicle_id}</div>
                  )}
                </div>

                {/* 📝 Description */}
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="2"
                    className={`form-control ${formErrors.description ? "is-invalid" : ""}`}
                  ></textarea>
                  {formErrors.description && (
                    <div className="text-danger small">{formErrors.description}</div>
                  )}
                </div>

                {/* 🕒 Hours & Rate & Cost */}
                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label">Heures</label>
                        <input
                            type="number"
                            name="hours_worked"
                            value={form.hours_worked}
                            onChange={handleChange}
                            className={`form-control ${formErrors.hours_worked ? "is-invalid" : ""}`}
                        />
                        {formErrors.hours_worked && (
                            <div className="text-danger small">{formErrors.hours_worked}</div>
                        )}
                    </div>
                    <div className="col-md-4">
                        <label className="form-label">Taux horaire (€)</label>
                        <input
                            type="number"
                            name="hourly_rate"
                            value={form.hourly_rate}
                            onChange={handleChange}
                            className={`form-control ${formErrors.hourly_rate ? "is-invalid" : ""}`}
                        />
                        {formErrors.hourly_rate && (
                            <div className="text-danger small">{formErrors.hourly_rate}</div>
                        )}
                    </div>
                    <div className="col-md-4">
                        <label className="form-label">Total (€)</label>
                        <input
                            type="number"
                            name="total_cost"
                            value={form.total_cost}
                            onChange={handleChange}
                            className={`form-control ${formErrors.total_cost ? "is-invalid" : ""}`}
                        />
                        {formErrors.total_cost && (
                            <div className="text-danger small">{formErrors.total_cost}</div>
                        )}
                    </div>
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      {isEditing ? "Mise à jour..." : "Ajout..."}
                    </span>
                  ) : isEditing ? (
                    "Mettre à jour"
                  ) : (
                    "Ajouter"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* 🔽 Sélection modales */}
      <SelectVehicleModal
        show={showSelectVehicleModal}
        onClose={() => setShowSelectVehicleModal(false)}
        onSelect={(veh) => {
          setSelectedVehicle(veh);
          setForm((f) => ({ ...f, vehicle_id: veh.id }));
          setShowSelectVehicleModal(false);
        }}
      />

      <ExpensesProvider>
        <SelectProjectModal
          show={showSelectProjectModal}
          onClose={() => setShowSelectProjectModal(false)}
          onSelect={(p) => {
            setSelectedProject(p);
            setForm((f) => ({ ...f, project_id: p.id }));
            setShowSelectProjectModal(false);
          }}
        />
      </ExpensesProvider>
    </>
  );
}
