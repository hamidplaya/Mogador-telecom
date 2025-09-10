import { useEffect, useRef, useState } from "react";
import { validateDevis } from "../../validators/Validator.js";
import { useDevis } from "../../context/DevisContext.jsx";
import ClientAutocomplete from "../autocomplete/ClientAutocomplete.jsx";

export default function DevisEdit({ dvs ,cancelEdit }){

    const [devis, setDevis] = useState({});
    const [formErrors, setFormErrors] = useState({});
    const { updateDevis } = useDevis();
    const [updateMessage, setUpdateMessage] = useState(null);
    const numberInputRef = useRef();
    const [isSubmitting, setIsSubmitting] = useState(false);
    useEffect(() => {
        setDevis(dvs);
        numberInputRef.current?.focus();
    }, [dvs]);

    /*const handleChange = (e) => {
        setDevis({ ...devis, [e.target.name]: e.target.value });
    };*/
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'name' || name === 'description') {
            setDevis(prev => ({
            ...prev,
            project: {
                ...prev.project,
                [name]: value,
            }
            }));
        } else {
            setDevis(prev => ({ ...prev, [name]: value }));
        }
    };
    const handleform = async (e) => {
        e.preventDefault();

        const errors = validateDevis({client_id:devis.project.client_id,name:devis.project.name,date:devis.date,number:devis.number,tva_rate:devis.tva_rate});
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await updateDevis(devis.id, {
                    "project_id": devis.project?.id,
                    "client_id": devis.project?.client?.id,
                    "name": devis.project?.name,
                    "description": devis.project?.description,
                    "number": devis.number,
                    "tva_rate": devis.tva_rate,
                    "date": devis.date
              });
        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setUpdateMessage(message);
            setTimeout(cancelEdit, 2000);
        }
        setIsSubmitting(false);
    };
    // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (updateMessage) {
            const timer = setTimeout(() => setUpdateMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [updateMessage]);

    return <>
        <div className="card">
                <div className="card-header"><h3 className="col col-sm-2">Client : </h3>
                    <div className="col-sm-12">
                        <div className="form-group">
                        {/*<ClientAutocomplete
                            onSelect={(client) => {
                                // مثلا: احفظ الـ ID في الـ form:
                                setDevis({ ...devis, client_id: client.id });
                            }}
                            value={devis?.project?.client?.name || ""}
                        />*/}
                        <ClientAutocomplete
                            onSelect={(client) => {
                                setDevis((prev) => ({
                                ...prev,
                                client_id: client.id,
                                project: {
                                    ...prev.project,
                                    client: client, // هذا هو المفتاح لتحديث العرض
                                },
                                }));
                            }}
                            value={devis?.project?.client?.name || ""}
                        />
                        {formErrors.client_id && <p className="text-danger">{formErrors.client_id[0]}</p>}
                        </div>
                   </div>
                </div>
                <div className="card-body">
                        {updateMessage && (
                        <div className="alert alert-success" role="alert">
                            {updateMessage}
                        </div>
                        )}
                        <form onSubmit={handleform} className="forms-sample">
                            <div className="row">
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="Inputnumber">Numéro</label>
                                        <input ref={numberInputRef} value={devis.number || ""} onChange={handleChange} name="number" type="text" className={`form-control ${formErrors.number ? 'is-invalid' : ''}`} id="Inputnumber" placeholder="Numéro" />
                                        {formErrors.number && <p className="text-danger">{formErrors.number[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-2">
                                    <div className="form-group">
                                        <label htmlFor="Inputtva_rate">Tva</label>
                                        <input value={devis.tva_rate || ""} onChange={handleChange}  name="tva_rate" type="number" className={`form-control ${formErrors.tva_rate ? 'is-invalid' : ''}`} id="Inputtva_rate" placeholder="Tva" />
                                        {formErrors.tva_rate && <p className="text-danger">{formErrors.tva_rate[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="Inputdate">Date</label>
                                        <input value={devis.date || ""} onChange={handleChange} name="date" type="date" className={`form-control ${formErrors.date ? 'is-invalid' : ''}`} id="Inputdate" placeholder="Date" />
                                        {formErrors.date && <p className="text-danger">{formErrors.date[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="form-group">
                                        <label htmlFor="Inputname">Nom de projet</label>
                                        <input value={devis?.project?.name || ""} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="Inputname" placeholder="Nom projet" />
                                        {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="form-group">
                                        <label htmlFor="Inputdescription">Description</label>
                                        <textarea rows="4" value={devis?.project?.description || ""} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                        {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                                    </div>
                                </div>

                            </div>
                            <div className="float-right">
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> {" "}
                                            En cours...
                                        </>
                                    ) : (
                                        "Mettre à jour"
                                    )}
                                </button>
                                <button type="button" className="btn btn-secondary"  onClick={cancelEdit}>
                                    Annuler
                                </button>
                            </div><br/>
                        </form>
                </div>
        </div>
    </>
}
