import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { validateProject } from "../../../validators/Validator.js";
import { useProjects } from "../../../context/ProjectsContext.jsx";
import { useClientDashboard } from "../../../context/ClientDashboarContext.jsx";
import { useDevis } from "../../../context/DevisContext.jsx";

export default function ProjectClientAdd({ editMode = false, projectToEdit = null, onCancelEdit }){

    const { clientId } = useParams();
    const { addProjects,updateProjects  } = useProjects();
    const initialProject = {
        name: "",
        start_date : "",
        end_date: "",
        client_id: clientId,
        description: "",
        status: "Draft",
    };
    const [project, setProject] = useState(initialProject);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { refreshStats } = useClientDashboard();
    const { refreshDevis } = useDevis();

    useEffect(() => {
        if (editMode && projectToEdit) {
            // تحديث القيمة المدخلة
            let updatedProject = {
                id: projectToEdit.id,
                client_id: clientId,
                name: projectToEdit.name,
                description: projectToEdit.description,
                start_date: projectToEdit.start_date,
                end_date: projectToEdit.end_date,
                status: projectToEdit.status,
            };
            setProject(updatedProject);
        } else {
            setProject(initialProject); // ← تفريغ النموذج عند الخروج من التعديل
        }
    }, [editMode, projectToEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        // تحديث القيمة المدخلة
        let newProject = { ...project, [name]: value };
        // تحديث الحالة
        setProject(newProject);
    };

    const handleform = async (e) => {
        e.preventDefault();

        const errors = validateProject(project);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        let response;
        if (editMode) {
            response = await updateProjects(project.id, project);
        } else {
            response = await addProjects(project);
        }

        const { message, errors: apiErrors } = response;

        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setProject(initialProject);
            setAddMessage(message);
            if (editMode && typeof onCancelEdit === 'function') {
                onCancelEdit(); // ← إغلاق وضع التعديل بعد نجاح العملية
            }
            refreshStats()
            refreshDevis()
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
                <div className="card-header">
                    <h3 className="col col-sm-2">Project : </h3>
                </div>
                <div className="card-body">
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                    <form onSubmit={handleform} className="forms-sample">
                        <div className="row">
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputname">Nom de projet</label>
                                    <input value={project.name || ""} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="Inputname" placeholder="Nom projet" />
                                    {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputdescription">Description</label>
                                    <textarea rows="4" value={project.description || ""} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                                </div>
                            </div>

                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputnumber">Date de début</label>
                                    <input value={project.start_date || ""} onChange={handleChange} name="start_date" type="date" className={`form-control ${formErrors.start_date ? 'is-invalid' : ''}`} id="Inputstart_date" placeholder="Date de début" />
                                    {formErrors.start_date && <p className="text-danger">{formErrors.start_date[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-2">
                                <div className="form-group">
                                    <label htmlFor="Inputend_date">Date de fin</label>
                                    <input value={project.end_date || ""} onChange={handleChange}  name="end_date" type="date" className={`form-control ${formErrors.end_date ? 'is-invalid' : ''}`} id="Inputend_date" placeholder="Date de fin" />
                                    {formErrors.end_date && <p className="text-danger">{formErrors.tva_rate[0]}</p>}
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
