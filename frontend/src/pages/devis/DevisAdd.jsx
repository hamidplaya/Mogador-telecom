import { useEffect, useState } from "react";
import { validateDevis } from "../../validators/Validator.js";
import { useDevis } from "../../context/DevisContext.jsx";
import ClientAutocomplete from "../autocomplete/ClientAutocomplete.jsx";

export default function DevisAdd(){

    const { addDevis } = useDevis();
    const initialDevis = {
        number: "",
        date : "",
        client_id: "",
        name: "",
        description: "",
        tva_rate: "20",
    };
    const [devis, setDevis] = useState(initialDevis);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);


    const  generateDevisNumber = ()=> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        return `DEV-${year}${month}-${random}`;
    }
    const handleChange = (e) => {
        setDevis({ ...devis, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        // استدعاء التحقق المحلي
        const errors = validateDevis(devis);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return; // لا تكمل الإرسال إذا هناك أخطاء محلية
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await addDevis(devis);
        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setDevis(initialDevis);
            setAddMessage(message);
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
                <div className="card-header"><h3 className="col col-sm-2">Client : </h3>
                    <ClientAutocomplete
                        onSelect={(client) => {
                            // مثلا: احفظ الـ ID في الـ form:
                            setDevis({ ...devis, client_id: client.id });
                        }}
                    />
                    {formErrors.client_id && <p className="text-danger">{formErrors.client_id[0]}</p>}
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

                            <button type="submit" disabled={isSubmitting } className="btn btn-primary">
                                {isSubmitting  ? "En cours..." : "Ajouter"}
                            </button>
                        </div><br/>
                    </form>

                </div>
            </div>

    )
}
