//AddTaskModal.jsx
import { useState, useEffect, useMemo } from "react";
import { validateProjectTask } from "../../../validators/Validator";
import { useTasks } from "../../../context/TasksContext";
import SelectVehicleModal from "./SelectVehicleModal";
import SelectTechnicianModal from "./SelectTechnicianModal";

export default function AddTaskModal({
  show,
  onClose,
  project = null,
  task = null,
  isEditing = false,
  onAdded,
}) {
  const { addTask, updateTask } = useTasks();

  const [loading, setLoading] = useState(false);
  const [showSelectVehicleModal, setShowSelectVehicleModal] = useState(false);
  const [showSelectTechnicianModal, setShowSelectTechnicianModal] =
    useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedTechnician, setSelectedTechnician] = useState(null);

  const initialState = {
    id: null,
    project_id: "",
    technician_id: "",
    vehicle_id: "",
    description: "",
    hours_worked: "",
    hourly_rate: "",
    total_cost: "",
    task_date: new Date().toISOString().slice(0, 10),
  };

  const [form, setForm] = useState(initialState);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  /** Temporary list of tasks (for add mode) */
  const [tempTasks, setTempTasks] = useState([]);

  /** index of row being edited - null means add mode */
  const [editIndex, setEditIndex] = useState(null);

  // --------------------- INIT MODAL STATE ---------------------
  useEffect(() => {
    if (!show) return;

    if (isEditing && task) {
      // 👉 Mode EDIT (تعديل مهمة واحدة)
      setForm({
        id: task.id,
        project_id: task.project_id || project?.id || "",
        technician_id: task.technician_id || "",
        vehicle_id: task.task_vehicles?.[0]?.vehicle_id || "",
        description: task.description || "",
        task_date:
          task.task_date?.slice(0, 10) ||
          new Date().toISOString().slice(0, 10),
        hours_worked: task.hours_worked || "",
        hourly_rate: task.hourly_rate || "",
        total_cost: task.total_cost || "",
      });

      setTempTasks([]); // ما نحتاجوش لائحة مؤقتة هنا
      setSelectedVehicle(task.task_vehicles?.[0]?.vehicle || null);
      setSelectedTechnician(task.technician || null);
      setFeedback({ type: "", message: "" });
      setFormErrors({});
      setEditIndex(null); // editIndex هنا يخص فقط الجدول المؤقت
    } else {
      // 👉 Mode ADD (إضافة عدة مهام)
      setForm({ ...initialState, project_id: project?.id || "" });
      setTempTasks([]);
      setSelectedVehicle(null);
      setSelectedTechnician(null);
      setFeedback({ type: "", message: "" });
      setFormErrors({});
      setEditIndex(null);
    }
  }, [show, isEditing, task, project]);

  // --------------------- TOTAL TEMP COST ---------------------
  const totalTempCost = useMemo(() => {
    return Array.isArray(tempTasks)
      ? tempTasks.reduce(
          (sum, t) => sum + (parseFloat(t.total_cost) || 0),
          0
        )
      : 0;
  }, [tempTasks]);

  // --------------------- HANDLE CHANGE ---------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedTask = { ...form, [name]: value };

    const hours = parseFloat(updatedTask.hours_worked) || 0;
    const rate = parseFloat(updatedTask.hourly_rate) || 0;
    const cost = parseFloat(updatedTask.total_cost) || 0;

    if (name === "total_cost" && hours > 0) {
      updatedTask.hourly_rate = (parseFloat(value) / hours).toFixed(2);
    } else if (name === "hourly_rate" && hours > 0) {
      updatedTask.total_cost = (parseFloat(value) * hours).toFixed(2);
    } else if (name === "hours_worked") {
      if (rate > 0) updatedTask.total_cost = (rate * hours).toFixed(2);
      else if (cost > 0 && hours > 0)
        updatedTask.hourly_rate = (cost / hours).toFixed(2);
    }

    setForm({ ...updatedTask, project_id: project?.id || form.project_id || "" });
  };

  // --------------------- RESET FORM ---------------------
  const resetFormState = () => {
    setForm({ ...initialState, project_id: project?.id || "" });
    setSelectedVehicle(null);
    setSelectedTechnician(null);
    setFormErrors({});
    setEditIndex(null);
  };

  // --------------------- ADD / EDIT ROW IN TEMP TABLE ---------------------
  const handleAddToTable = () => {
    const validationErrors = validateProjectTask(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    const taskData = {
      ...form,
      vehicle: selectedVehicle,
      technician: selectedTechnician,
    };

    if (editIndex !== null) {
      // edit existing row
      setTempTasks((prev) =>
        prev.map((item, idx) => (idx === editIndex ? taskData : item))
      );
      setFeedback({
        type: "success",
        message: "Tâche modifiée dans la liste temporaire ✔️",
      });
    } else {
      // add new row
      setTempTasks((prev) => [...prev, taskData]);
      setFeedback({
        type: "success",
        message: "Tâche ajoutée dans la liste temporaire ✔️",
      });
    }

    resetFormState();
  };

  const handleEditRow = (index) => {
    const t = tempTasks[index];

    setForm({
      project_id: project?.id || "",
      technician_id: t.technician_id || t.technician?.id || "",
      vehicle_id: t.vehicle_id || t.vehicle?.id || "",
      description: t.description || "",
      hours_worked: t.hours_worked || "",
      hourly_rate: t.hourly_rate || "",
      total_cost: t.total_cost || "",
      task_date: t.task_date || new Date().toISOString().slice(0, 10),
    });

    setSelectedVehicle(t.vehicle || null);
    setSelectedTechnician(t.technician || null);
    setEditIndex(index);
    setFormErrors({});
    setFeedback({
      type: "info",
      message: "Mode édition : vous modifiez une tâche existante.",
    });
  };

  const handleDeleteRow = (index) => {
    setTempTasks((prev) => prev.filter((_, idx) => idx !== index));
    if (editIndex === index) resetFormState();
  };

  const handleCancelEdit = () => {
    resetFormState();
    setFeedback({
      type: "secondary",
      message: "Modification annulée. Mode ajout activé.",
    });
  };

  // --------------------- SUBMIT (ADD OR UPDATE) ---------------------
  const handleSubmitAll = async () => {
    // 🟡 MODE EDIT : تحديث مهمة واحدة فقط في الـ DB
    if (isEditing && task) {
      const validationErrors = validateProjectTask(form);
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        return;
      }

      setLoading(true);
      try {
        await updateTask(task.id, form)
        setFeedback({
          type: "success",
          message: "Tâche mise à jour avec succès ✔️",
        });

        if (onAdded) onAdded("Tâche mise à jour");
        onClose();
      } catch (error) {
        setFeedback({
          type: "danger",
          message: error.response?.data?.message || "Erreur inconnue",
        });
      } finally {
        setLoading(false);
      }
      return; // مهم باش ما يمشيش لكود الإضافة المتعددة
    }

    // 🟢 MODE ADD : إضافة عدة مهام دفعة واحدة
    if (!Array.isArray(tempTasks) || tempTasks.length === 0) {
      setFeedback({
        type: "danger",
        message: "⚠️ Ajouter au moins une tâche dans la liste",
      });
      return;
    }

    setLoading(true);
    try {
      for (let t of tempTasks) {
        await addTask({ ...t, project_id: project.id });
      }
      setFeedback({
        type: "success",
        message: "Toutes les tâches ont été ajoutées ✔️",
      });
      if (onAdded) onAdded("Toutes les tâches ajoutées");
      onClose();
    } catch (error) {
      setFeedback({
        type: "danger",
        message: error.response?.data?.message || "Erreur inconnue",
      });
    } finally {
      setLoading(false);
    }
  };

  // --------------------- RENDER ---------------------
  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content shadow-lg rounded-4">
            {/* Header */}
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title fw-bold">
                {isEditing ? "✏️ Modifier une tâche" : "➕ Ajouter plusieurs tâches"}
              </h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            <div className="modal-body">
              {feedback.message && (
                <div className={`alert alert-${feedback.type} mb-3`}>
                  {feedback.message}
                </div>
              )}

              {/* FORM */}
              <div className="border rounded p-3 mb-4 bg-light">
                {/* Date */}
                <div className="mb-2">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="task_date"
                    className={`form-control ${
                      formErrors.task_date ? "is-invalid" : ""
                    }`}
                    value={form.task_date}
                    onChange={handleChange}
                  />
                  {formErrors.task_date && (
                    <div className="invalid-feedback">
                      {formErrors.task_date}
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

                {/* Vehicle */}
                <div className="mb-2">
                  <label className="form-label">Véhicule</label>
                  <div className="input-group">
                    <input
                      type="text"
                      readOnly
                      className={`form-control ${
                        formErrors.vehicle_id ? "is-invalid" : ""
                      }`}
                      value={selectedVehicle?.name || ""}
                      placeholder="Sélectionner un véhicule"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => setShowSelectVehicleModal(true)}
                    >
                      <i className="ik ik-search"></i>
                    </button>
                    {formErrors.vehicle_id && (
                      <div className="invalid-feedback d-block">
                        {formErrors.vehicle_id}
                      </div>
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
                  {formErrors.description && (
                    <div className="invalid-feedback">
                      {formErrors.description}
                    </div>
                  )}
                </div>

                {/* Hours/Rate/Total */}
                <div className="row">
                  <div className="col-md-4 mb-2">
                    <label className="form-label">Heures</label>
                    <input
                      type="number"
                      name="hours_worked"
                      className={`form-control ${
                        formErrors.hours_worked ? "is-invalid" : ""
                      }`}
                      value={form.hours_worked}
                      onChange={handleChange}
                    />
                    {formErrors.hours_worked && (
                      <div className="invalid-feedback">
                        {formErrors.hours_worked}
                      </div>
                    )}
                  </div>
                  <div className="col-md-4 mb-2">
                    <label className="form-label">Taux horaire</label>
                    <input
                      type="number"
                      name="hourly_rate"
                      className={`form-control ${
                        formErrors.hourly_rate ? "is-invalid" : ""
                      }`}
                      value={form.hourly_rate}
                      onChange={handleChange}
                    />
                    {formErrors.hourly_rate && (
                      <div className="invalid-feedback">
                        {formErrors.hourly_rate}
                      </div>
                    )}
                  </div>
                  <div className="col-md-4 mb-2">
                    <label className="form-label">Coût total</label>
                    <input
                      type="number"
                      name="total_cost"
                      className={`form-control ${
                        formErrors.total_cost ? "is-invalid" : ""
                      }`}
                      value={form.total_cost}
                      onChange={handleChange}
                    />
                    {formErrors.total_cost && (
                      <div className="invalid-feedback">
                        {formErrors.total_cost}
                      </div>
                    )}
                  </div>
                </div>

                {/* Add / Edit / Cancel buttons (add-mode only) */}
                {!isEditing && (
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    {editIndex !== null && (
                      <span className="text-muted small">
                        Vous modifiez la ligne n° {editIndex + 1}
                      </span>
                    )}
                    <div className="ms-auto d-flex gap-2">
                      {editIndex !== null && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary me-2"
                          onClick={handleCancelEdit}
                        >
                          Annuler modification
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={handleAddToTable}
                      >
                        {editIndex !== null
                          ? "✔️ Modifier la tâche"
                          : "➕ Ajouter & Rester"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* TEMP TASKS TABLE (add-mode only) */}
              {!isEditing && tempTasks.length > 0 && (
                <div className="table-responsive border rounded p-2 mt-3">
                  <table className="table table-sm table-bordered align-middle mb-0">
                    <thead className="table-primary">
                      <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Technicien</th>
                        <th>Véhicule</th>
                        <th>Description</th>
                        <th>Heures</th>
                        <th>Coût</th>
                        <th style={{ width: "170px" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tempTasks.map((t, index) => (
                        <tr
                          key={index}
                          className={
                            editIndex === index ? "table-warning" : ""
                          }
                        >
                          <td>{index + 1}</td>
                          <td>{t.task_date}</td>
                          <td>{t.technician?.name}</td>
                          <td>{t.vehicle?.name}</td>
                          <td>{t.description}</td>
                          <td>{t.hours_worked}</td>
                          <td>{t.total_cost} DH</td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-success me-2"
                              title="Modifier"
                              onClick={() => handleEditRow(index)}
                            >
                              <i className="ik ik-edit"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Supprimer"
                              onClick={() => handleDeleteRow(index)}
                            >
                              <i className="ik ik-trash-2"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="table-secondary fw-bold">
                        <td colSpan="6" className="text-end">
                          Total:
                        </td>
                        <td colSpan="2">
                          {totalTempCost.toFixed(2)} DH
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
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
                  ? "⏳ Envoi..."
                  : isEditing
                  ? "💾 Mettre à jour la tâche"
                  : "💾 Enregistrer toutes les tâches"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Select Modals */}
      <SelectVehicleModal
        show={showSelectVehicleModal}
        onClose={() => setShowSelectVehicleModal(false)}
        onSelect={(veh) => {
          setSelectedVehicle(veh);
          setForm((prev) => ({ ...prev, vehicle_id: veh.id }));
          setShowSelectVehicleModal(false);
        }}
      />

      <SelectTechnicianModal
        show={showSelectTechnicianModal}
        onClose={() => setShowSelectTechnicianModal(false)}
        onSelect={(tech) => {
          setSelectedTechnician(tech);
          setForm((prev) => ({ ...prev, technician_id: tech.id }));
          setShowSelectTechnicianModal(false);
        }}
      />
    </>
  );
}
