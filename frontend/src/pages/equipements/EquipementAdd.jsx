import { useEffect, useState } from "react";
//import { useClients } from "../../context/ClientContext";
import { validateEquipement } from "../../validators/Validator.js";
import { useEquipements } from "../../context/EquipementContext.jsx";

export default function EquipementAdd(){
    const { addEquipement } = useEquipements();
    const initialEquipement = {
        name: "",
        unit_cost: 0,
        quantity: 0,
    };
    const [equipement, setEquipement] = useState(initialEquipement);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        setEquipement({ ...equipement, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        // استدعاء التحقق المحلي
        const errors = validateEquipement(equipement);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return; // لا تكمل الإرسال إذا هناك أخطاء محلية
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await addEquipement(equipement);
        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setEquipement(initialEquipement);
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

    return <>

            <div className="card">
                <div className="card-header"><h3>Ajouter Equipement</h3></div>
                <div className="card-body">
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                <form onSubmit={handleform} className="forms-sample">
                    <div className="row">
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="InputName">Name</label>
                                <input value={equipement.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
                                {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="Inputunit_cost">Coût unitaire</label>
                                <input value={equipement.unit_cost} onChange={handleChange}  name="unit_cost" type="number" className={`form-control ${formErrors.unit_cost ? 'is-invalid' : ''}`} id="Inputunit_cost" placeholder="coût unitaire" />
                                {formErrors.unit_cost && <p className="text-danger">{formErrors.unit_cost[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="Inputquantity">Quantité</label>
                                <input value={equipement.quantity} onChange={handleChange}  name="quantity" type="number" className={`form-control ${formErrors.quantity ? 'is-invalid' : ''}`} id="Inputquantity" placeholder="Quantité" />
                                {formErrors.quantity && <p className="text-danger">{formErrors.quantity[0]}</p>}
                            </div>
                        </div>

                    </div>
                    <div className="float-right">
                        {/*<button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> {" "}
                                    En cours...
                                </>
                            ) : (
                                "Ajouter"
                            )}
                        </button>*/}
                        <button type="submit" disabled={isSubmitting } className="btn btn-primary">
                            {isSubmitting  ? "En cours..." : "Ajouter"}
                        </button>
                    </div><br/>
                </form>
                </div>
            </div>


    </>
}
