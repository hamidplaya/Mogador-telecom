import { useEffect, useState } from "react";
import { validateProjectTask } from "../../validators/Validator.js";
import { useProjectDashboard } from "../../context/ProjectDashboarContext.jsx";
import TechnicianAutocomplete from "../autocomplete/TechnicianAutocomplete.jsx";
import VehicleAutocomplete from "../autocomplete/VehicleAutocomplete.jsx";

import { useParams } from "react-router-dom";

export default function ProjectTaskAdd({ editMode = false, taskToEdit = null, onCancelEdit }){

    const { projectId } = useParams();
    const { addProjectTask,updateProjectTasks,refreshStats  } = useProjectDashboard();
    const initialTask = {
        technician_id: "",
        vehicle_id: "",
        task_date : "",
        project_id: projectId,
        description: "",
        hours_worked: "",
        hourly_rate: "",
        total_cost: "",
    };
    const [task, setTask] = useState(initialTask);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [errorMessage, setErrorMessage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedTechnicianName, setSelectedTechnicianName] = useState("");
    const [selectedVehicleName, setSelectedVehicleName] = useState("");

    useEffect(() => {
        if (editMode && taskToEdit) {
            const updatedTask = {
                ...taskToEdit,
                vehicle_id: taskToEdit?.task_vehicles?.[0]?.vehicle?.id || "", // إضافة المركبة إذا كانت موجودة
            };
            setTask(updatedTask);
        } else {
            setTask(initialTask); // ← تفريغ النموذج عند الخروج من التعديل
        }
    }, [editMode, taskToEdit]);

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
        if (editMode) {
            let cleanTask = { ...task };
            // إذا في وضع التعديل وتم تفريغ المركبة، نحولها إلى null
            if (editMode && (!cleanTask.vehicle_id || cleanTask.vehicle_id === "")) {
                cleanTask.vehicle_id = null;
            }
            response = await updateProjectTasks(task.id, cleanTask);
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
            setTask(initialTask);
            setSelectedTechnicianName(""); // تفريغ الحقول المرجعية
            setSelectedVehicleName("");    // تفريغ الحقول المرجعية
            refreshStats();
            setAddMessage(message);
            if (editMode && typeof onCancelEdit === 'function') {
                onCancelEdit(); // ← إغلاق وضع التعديل بعد نجاح العملية
            }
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

    return (
        <div className="card">
                <div className="card-header"><h3 className="col col-sm-2">Technicien : </h3>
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
                    {/*<VehicleAutocomplete
                        onSelect={(vehicle) => {
                             setTask({ ...task, vehicle_id: vehicle.id });
                        }}
                        onChange={(e) => {
                            const { value } = e.target;
                            if ( value == "" ) {
                                task.vehicle_id = ""
                            }
                            console.log("VehicleAutocomplete onChange",value)
                        }}
                        value={task.vehicle_id ? taskToEdit?.task_vehicles?.[0]?.vehicle?.name || "" : ""}
                    />*/}
                    <VehicleAutocomplete
                        value={task.vehicle_id ? taskToEdit?.task_vehicles?.[0]?.vehicle?.name || "" : ""}
                        onSelect={(vehicle) => {
                            if (vehicle === null) {
                                const { vehicle_id: _, ...rest } = task;
                                setTask(rest); // حذف vehicle_id
                                setSelectedVehicleName(""); // تفريغ الاسم
                            } else {
                                setTask({ ...task, vehicle_id: vehicle.id });
                                setSelectedVehicleName(vehicle.name); // حفظ الاسم
                            }
                        }}
                    />
                    {formErrors.vehicle_id && <p className="text-danger">{formErrors.vehicle_id[0]}</p>}
                </div>
                <div className="card-body">
                    {errorMessage && (
                        <div className="alert alert-warning alert-dismissible fade show" role="alert">
                            {typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Une erreur inconnue est survenue'}
                            <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                        </div>
                    )}
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                    <form onSubmit={handleform} className="forms-sample">
                        <div className="row">
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputtask_date">Date</label>
                                    <input value={task.task_date} onChange={handleChange} name="task_date" type="date" className={`form-control ${formErrors.task_date ? 'is-invalid' : ''}`} id="Inputtask_date" placeholder="Date" />
                                    {formErrors.task_date && <p className="text-danger">{formErrors.task_date[0]}</p>}
                                </div>
                            </div>
                             <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputdescription">Description</label>
                                    <textarea rows="4" value={task.description} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-2">
                                <div className="form-group">
                                    <label htmlFor="Inputhours_worked">Heures Travaillées</label>
                                    <input value={task.hours_worked} onChange={handleChange}  name="hours_worked" type="number" className={`form-control ${formErrors.hours_worked ? 'is-invalid' : ''}`} id="Inputhours_worked" placeholder="Heures Travaillées" />
                                    {formErrors.hours_worked && <p className="text-danger">{formErrors.hours_worked[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputhourly_rate">taux horaire</label>
                                    <input value={task.hourly_rate} onChange={handleChange} name="hourly_rate" type="number" className={`form-control ${formErrors.hourly_rate ? 'is-invalid' : ''}`} id="Inputhourly_rate" placeholder="Taux horaire" />
                                    {formErrors.hourly_rate && <p className="text-danger">{formErrors.hourly_rate[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputtotal_cost">Coût Total</label>
                                    <input value={task.total_cost} onChange={handleChange} name="total_cost" type="number" className={`form-control ${formErrors.total_cost ? 'is-invalid' : ''}`} id="Inputtotal_cost" placeholder="Coût Total" />
                                    {formErrors.total_cost && <p className="text-danger">{formErrors.total_cost[0]}</p>}
                                </div>
                            </div>


                        </div>
                        <div className="float-right">

                            <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                                {isSubmitting ? "En cours..." : editMode ? "Modifier" : "Ajouter"}
                            </button>

                            {editMode && (
                                <button type="button" className="btn btn-secondary ml-2" onClick={onCancelEdit}>
                                    Annuler
                                </button>
                            )}
                        </div><br/>
                    </form>

                </div>
            </div>

    )
}
