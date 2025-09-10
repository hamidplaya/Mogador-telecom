/*DevisClientAdd.jsx*/
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDevis } from "../../../context/DevisContext.jsx";
import { validateDevis } from "../../../validators/Validator.js";
import { useClientDashboard } from "../../../context/ClientDashboarContext.jsx";
import { useProjects } from "../../../context/ProjectsContext.jsx";

export default function DevisClientAdd({ editMode = false, devisToEdit = null, onCancelEdit }){

    const { clientId } = useParams();
    const { addDevis,updateDevis  } = useDevis();
    const initialDevis = {
        number: "",
        date : "",
        client_id: clientId,
        name: "",
        description: "",
        tva_rate: "20",
    };
    const [devis, setDevis] = useState(initialDevis);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { refreshStats } = useClientDashboard();
    const { refreshProjects } = useProjects();

    useEffect(() => {
        if (editMode && devisToEdit) {
            // تحديث القيمة المدخلة
            let updatedDevis = { ...devisToEdit,client_id: clientId, name: devisToEdit.project.name, description: devisToEdit.project.description };
            setDevis(updatedDevis);
        } else {
            setDevis(initialDevis); // ← تفريغ النموذج عند الخروج من التعديل
        }
    }, [editMode, devisToEdit]);

    const  generateDevisNumber = ()=> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        return `DEV-${year}${month}-${random}`;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        // تحديث القيمة المدخلة
        let newDevis = { ...devis, [name]: value };
        // تحديث الحالة
        setDevis(newDevis);
    };

    const handleform = async (e) => {
        e.preventDefault();

        const errors = validateDevis(devis);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        let response;
        if (editMode) {
            response = await updateDevis(devis.id, devis);
        } else {
            response = await addDevis(devis);
        }

        const { message, errors: apiErrors } = response;

        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setDevis(initialDevis);
            setAddMessage(message);
            if (editMode && typeof onCancelEdit === 'function') {
                onCancelEdit(); // ← إغلاق وضع التعديل بعد نجاح العملية
            }
            refreshStats();
            refreshProjects();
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
        // number devis
    useEffect(() => {
        setDevis({ ...devis, number: generateDevisNumber() });
    }, []);

    return (
        <div className="card">
                <div className="card-header">
                    <h3 className="col col-sm-2">Devis : </h3>
                </div>
                <div className="card-body">
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                    <form onSubmit={handleform} className="forms-sample">
                        <div className="row">
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputnumber">Numéro</label>
                                    <input value={devis.number} onChange={handleChange} name="number" type="text" className={`form-control ${formErrors.number ? 'is-invalid' : ''}`} id="Inputnumber" placeholder="Numéro" />
                                    {formErrors.number && <p className="text-danger">{formErrors.number[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-2">
                                <div className="form-group">
                                    <label htmlFor="Inputtva_rate">Tva</label>
                                    <input value={devis.tva_rate} onChange={handleChange}  name="tva_rate" type="number" className={`form-control ${formErrors.tva_rate ? 'is-invalid' : ''}`} id="Inputtva_rate" placeholder="Tva" />
                                    {formErrors.tva_rate && <p className="text-danger">{formErrors.tva_rate[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputdate">Date</label>
                                    <input value={devis.date} onChange={handleChange} name="date" type="date" className={`form-control ${formErrors.date ? 'is-invalid' : ''}`} id="Inputdate" placeholder="Date" />
                                    {formErrors.date && <p className="text-danger">{formErrors.date[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputname">Nom de projet</label>
                                    <input value={devis.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="Inputname" placeholder="Nom projet" />
                                    {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputdescription">Description</label>
                                    <textarea rows="4" value={devis.description} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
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
