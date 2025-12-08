//VehicleTaskAdd.jsx

import { useEffect, useState } from "react";
import { useProjectDashboard } from "../../context/ProjectDashboarContext";
import ProjectAutocomplete from "../autocomplete/ProjectAutocomplete.jsx";
import { validateProjectTask } from "../../validators/Validator.js";
import TechnicianAutocomplete from "../autocomplete/TechnicianAutocomplete.jsx";

export default function VehicleTaskAdd({ vehicle, taskToEdit, onClose, onTaskAdded }) {


    const { addProjectTask,updateProjectTasks } = useProjectDashboard();
    const [formErrors, setFormErrors] = useState({});
    //const [errors, setErrors] = useState({});
    const [addMessage, setAddMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    //const [loading, setLoading] = useState(false);
    const initialTask = taskToEdit || {
        technician_id: "",
        vehicle_id: vehicle.id,
        task_date: "",
        project_id: "",
        description: "",
        hours_worked: "",
        hourly_rate: "",
        total_cost: "",
    };
    const [task, setTask] = useState(initialTask);
    const [selectedProjectName, setSelectedProjectName] = useState("");
    const [selectedTechnicianName, setSelectedTechnicianName] = useState("");


    const handleChange = (e) => {
        const { name, value } = e.target;
         // تحديث القيمة المدخلة
        let updatedTask = { ...task, [name]: value };

        // تحويل القيم لأرقام
        const hours = parseFloat(updatedTask.hours_worked) || 0;
        const rate = parseFloat(updatedTask.hourly_rate) || 0;
        const cost = parseFloat(updatedTask.total_cost) || 0;

        // منطق التحديث التلقائي
        if (name === "total_cost" && hours > 0) {
            updatedTask.hourly_rate = (parseFloat(value) / hours).toFixed(2);
        } else if (name === "hourly_rate" && hours > 0) {
            updatedTask.total_cost = (parseFloat(value) * hours).toFixed(2);
        } else if (name === "hours_worked") {
            if (rate > 0) {
                updatedTask.total_cost = (rate * parseFloat(value)).toFixed(2);
            } else if (cost > 0) {
                updatedTask.hourly_rate = (cost / parseFloat(value)).toFixed(2);
            }
        }
        // تحديث الحالة
        setTask(updatedTask);
    };

    const handleform = async (e) => {
        e.preventDefault();

        const errors = validateProjectTask(task);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);

        let response;
        if (taskToEdit) {
            let cleanTask = { ...task };
            // إذا في وضع التعديل وتم تفريغ المركبة، نحولها إلى null
            if ( (!cleanTask.vehicle_id || cleanTask.vehicle_id === "")) {
                cleanTask.vehicle_id = null;
            }
            response = await updateProjectTasks(taskToEdit.id, cleanTask);
        } else {
            response = await addProjectTask(task);
        }

        const { message, errors: apiErrors } = response;

        if (apiErrors) {
            setFormErrors(apiErrors);
            setErrorMessage(apiErrors);
        } else {
            setFormErrors({});
            setErrorMessage(null);
            setAddMessage(message);
            if (onTaskAdded) onTaskAdded();
            handleClose();
        }

        setIsSubmitting(false);
    };
        // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (addMessage) {
            const timer = setTimeout(() => setAddMessage(null), 2000);
            return () => clearTimeout(timer);
        }
    }, [addMessage]);

    const handleClose = () => {
        setTask({
            technician_id: "",
            vehicle_id: vehicle.id,
            task_date: "",
            project_id: "",
            description: "",
            hours_worked: "",
            hourly_rate: "",
            total_cost: "",
        });
        setSelectedProjectName("");
        setSelectedTechnicianName("");
        setFormErrors({});
        setErrorMessage(null);
        setAddMessage(null);
        onClose();
    };

    return (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-lg  modal-dialog-centered" role="document">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">
                            Ajouter une Tâche pour {vehicle.name}
                        </h5>
                        <button type="button" className="close" onClick={handleClose}>
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div className="modal-body">
                        {errorMessage && (
                            <div className="alert alert-warning alert-dismissible fade show" role="alert">
                                {typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Une erreur inconnue est survenue'}
                                <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                            </div>
                        )}
                        {addMessage && <div className="alert alert-success">{addMessage}</div>}
                        <form onSubmit={handleform}>
                            <div className="form-group">
                                <ProjectAutocomplete
                                    onSelect={(project) => {
                                        // مثلا: احفظ الـ ID في الـ form:
                                        if (project === null) {
                                            // Clear project
                                            setTask({ ...task, project_id: "" }); // ✅ set to null
                                            setSelectedProjectName("");
                                        } else {
                                            setTask({ ...task, project_id: project.id });
                                            setSelectedProjectName(project.name);
                                        }
                                    }}
                                    value={taskToEdit?.project?.name || ""}
                                />
                                {formErrors.project_id && <p className="text-danger">{formErrors.project_id[0]}</p>}
                            </div>
                            <div className="form-group">
                                <TechnicianAutocomplete
                                        onSelect={(technician) => {
                                            // مثلا: احفظ الـ ID في الـ form:
                                            if (technician === null) {
                                                setTask({ ...task, technician_id: "" });
                                                setSelectedTechnicianName("");
                                            } else {
                                                setTask({ ...task, technician_id: technician.id });
                                                setSelectedTechnicianName(technician.name);
                                            }
                                        }}
                                        value={taskToEdit?.technician?.name || ""}
                                    />
                                {formErrors.technician_id && <p className="text-danger">{formErrors.technician_id[0]}</p>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="Inputtask_date">Date</label>
                                <input
                                    type="date"
                                    name="task_date"
                                    className={`form-control ${formErrors.task_date ? 'is-invalid' : ''}`} id="Inputtask_date"
                                    value={task.task_date|| ""}
                                    onChange={handleChange}
                                    placeholder="Date"
                                />
                                {formErrors.task_date && <div className="text-danger">{formErrors.task_date[0]}</div>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="Inputdescription">Description</label>
                                <textarea
                                    rows="4"
                                    name="description"
                                    className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription"
                                    value={task.description|| ""}
                                    onChange={handleChange}
                                    placeholder="Description"
                                />
                                {formErrors.description && <div className="text-danger">{formErrors.description[0]}</div>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="Inputhours_worked">Heures Travaillées</label>
                                <input
                                    type="number"
                                    name="hours_worked"
                                    className={`form-control ${formErrors.hours_worked ? 'is-invalid' : ''}`} id="Inputhours_worked"
                                    value={task.hours_worked|| ""}
                                    onChange={handleChange}
                                    placeholder="Heures Travaillées"
                                />
                                {formErrors.hours_worked && <div className="text-danger">{formErrors.hours_worked[0]}</div>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="Inputhourly_rate">Taux Horaire</label>
                                <input
                                    type="number"
                                    name="hourly_rate"
                                    className={`form-control ${formErrors.hourly_rate ? 'is-invalid' : ''}`} id="Inputhourly_rate"
                                    value={task.hourly_rate|| ""}
                                    onChange={handleChange}
                                    placeholder="Taux Horaire"
                                />
                                {formErrors.hourly_rate && <div className="text-danger">{formErrors.hourly_rate[0]}</div>}
                            </div>
                            <div className="form-group">
                                <label htmlFor="Inputtotal_cost">Coût Total</label>
                                <input
                                    type="number"
                                    name="total_cost"
                                    className={`form-control ${formErrors.total_cost ? 'is-invalid' : ''}`} id="Inputtotal_cost"
                                    value={task.total_cost|| ""}
                                    onChange={handleChange}
                                    placeholder="Coût Total"
                                />
                                {formErrors.total_cost && <div className="text-danger">{formErrors.total_cost[0]}</div>}
                            </div>


                            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                {isSubmitting
                                    ? (taskToEdit ? "Mise à jour..." : "Création...")   // ⏳ لما كاين submit
                                    : (taskToEdit ? "Mettre à jour" : "Créer")          // ✅ العادي
                                }
                            </button>
                            <button type="button" className="btn btn-secondary ml-2" onClick={handleClose}>
                                Annuler
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
