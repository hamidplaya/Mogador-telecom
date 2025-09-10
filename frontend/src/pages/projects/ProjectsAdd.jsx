import { useEffect, useState } from "react";
import { validateProject } from "../../validators/Validator.js";
import ClientAutocomplete from "../autocomplete/ClientAutocomplete.jsx";
import { useProjects } from "../../context/ProjectsContext.jsx";

export default function ProjectsAdd({ mode = 'add', setMode, projectToEdit }){

    const { addProjects,updateProjects } = useProjects();
    const initialProjects = {
        name: "",
        start_date : "",
        end_date: "",
        client_id: "",
        description: "",
        status: "Draft",
    };
    const [project, setProject] = useState(initialProjects);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [generalError, setGeneralError] = useState(null)

    /*const  generateDevisNumber = ()=> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        return `PRO-${year}${month}-${random}`;
    }*/
    const handleChange = (e) => {
        setProject({ ...project, [e.target.name]: e.target.value });
    };
    /*const handleform = async (e) => {
        e.preventDefault();
        // استدعاء التحقق المحلي
        const errors = validateProject(project);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return; // لا تكمل الإرسال إذا هناك أخطاء محلية
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await addProjects(project);
        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setProject(initialProjects);
            setAddMessage(message);
        }
        setIsSubmitting(false);
    };*/
    const handleform = async (e) => {
        e.preventDefault();

        const errors = validateProject(project);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        setGeneralError(null); // إعادة تعيين الخطأ العام

        try {
            if (mode === 'edit' && projectToEdit) {
                const { message, errors: apiErrors } = await updateProjects(projectToEdit.id, project);
                if (apiErrors) {
                    setFormErrors(apiErrors);
                } else {
                    setFormErrors({});
                    setAddMessage(message);
                    setMode('add');
                    setProject(initialProjects);
                }
            } else {
                const { message, errors: apiErrors } = await addProjects(project);
                if (apiErrors) {
                    setFormErrors(apiErrors);
                } else {
                    setFormErrors({});
                    setProject(initialProjects);
                    setAddMessage(message);
                }
            }
        } catch (error) {
            if (error.response?.status === 403) {
                // هنا نخزن رسالة الخطأ العامة لتظهر في الفورم
                setGeneralError(error.response.data.message || "Action interdite");
            } else {
                setGeneralError("Une erreur est survenue.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };
        // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (addMessage) {
            const timer = setTimeout(() => setAddMessage(null), 2000);
            return () => clearTimeout(timer);
        }
    }, [addMessage]);
    useEffect(() => {
        if (mode === 'edit' && projectToEdit) {
            setProject({
                name: projectToEdit.name || "",
                start_date: projectToEdit.start_date || "",
                end_date: projectToEdit.end_date || "",
                client_id: projectToEdit.client_id || "",
                description: projectToEdit.description || "",
                status: projectToEdit.status || "Draft",
            });
        }
    }, [mode, projectToEdit]);
        // number Projects
    /*useEffect(() => {
        setProject({ ...project, number: generateDevisNumber() });
    }, []);*/

    return (
        <div className="card">
                <div className="card-header"><h3 className="col col-sm-2">Client : </h3>
                    <ClientAutocomplete
                        onSelect={(client) => {
                            // مثلا: احفظ الـ ID في الـ form:
                            setProject({ ...project, client_id: client.id });
                        }}
                    />
                    {formErrors.client_id && <p className="text-danger">{formErrors.client_id[0]}</p>}
                </div>
                <div className="card-body">
                {generalError && (
                    <div className="alert alert-danger" role="alert">
                        {generalError}
                    </div>
                )}
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                    <form onSubmit={handleform} className="forms-sample">
                        <div className="row">
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputname">Nom de projet</label>
                                    <input value={project.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="Inputname" placeholder="Nom projet" />
                                    {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputdescription">Description</label>
                                    <textarea rows="4" value={project.description} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-3">
                                <div className="form-group">
                                        <label htmlFor="Inputstatus">Status</label>
                                        <select value={project.status} onChange={handleChange} name="status" className={`form-control ${formErrors.status ? 'is-invalid' : ''}`} id="Inputstatus" placeholder="Status">
                                            <option value={"Draft"}>Draft</option>
                                            <option value={"In Progress"}>In Progress</option>
                                            <option value={"Completed"}>Completed</option>
                                            <option value={"Canceled"}>Canceled</option>
                                        </select>
                                        {formErrors.status && <p className="text-danger">{formErrors.status[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputnumber">Date de début</label>
                                    <input value={project.start_date} onChange={handleChange} name="start_date" type="date" className={`form-control ${formErrors.start_date ? 'is-invalid' : ''}`} id="Inputstart_date" placeholder="Date de début" />
                                    {formErrors.start_date && <p className="text-danger">{formErrors.start_date[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-2">
                                <div className="form-group">
                                    <label htmlFor="Inputend_date">Date de fin</label>
                                    <input value={project.end_date} onChange={handleChange}  name="end_date" type="date" className={`form-control ${formErrors.end_date ? 'is-invalid' : ''}`} id="Inputend_date" placeholder="Date de fin" />
                                    {formErrors.end_date && <p className="text-danger">{formErrors.tva_rate[0]}</p>}
                                </div>
                            </div>

                        </div>
                        <div className="float-right">

                           {/* <button type="submit" disabled={isSubmitting } className="btn btn-primary">
                                {isSubmitting  ? "En cours..." : "Ajouter"}
                            </button>*/}
                            <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                                {isSubmitting ? "En cours..." : mode === 'edit' ? "Mettre à jour" : "Ajouter"}
                            </button>
                        </div><br/>
                    </form>

                </div>
            </div>

    )
}
