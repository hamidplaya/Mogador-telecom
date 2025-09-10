import { useEffect, useRef, useState } from "react";
import { validateEquipement } from "../../validators/Validator.js";
import { useEquipements } from "../../context/EquipementContext.jsx";

export default function EquipementEdit({ clt ,cancelEdit }){

    const [equipement, setEquipement] = useState({});
    const [formErrors, setFormErrors] = useState({});
    const { updateEquipement } = useEquipements();
    const [updateMessage, setUpdateMessage] = useState(null);
    const nameInputRef = useRef();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setEquipement(clt);
        nameInputRef.current?.focus();
    }, [clt]);

    const handleChange = (e) => {
        setEquipement({ ...equipement, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        const errors = validateEquipement(equipement);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await updateEquipement(equipement.id, equipement);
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
                <div className="card-header"><h3>Modifier Equipement</h3></div>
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
                                        <label htmlFor="InputName">Name</label>
                                        <input ref={nameInputRef} value={equipement.name || ""} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
                                        {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="Inputunit_cost">Coût unitaire</label>
                                        <input value={equipement.unit_cost  || "0"} onChange={handleChange}  name="unit_cost" type="number" className={`form-control ${formErrors.unit_cost ? 'is-invalid' : ''}`} id="Inputunit_cost" placeholder="coût unitaire" />
                                        {formErrors.unit_cost && <p className="text-danger">{formErrors.unit_cost[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="Inputquantity">Quantité</label>
                                        <input value={equipement.quantity  || "0"} onChange={handleChange}  name="quantity" type="number" className={`form-control ${formErrors.quantity ? 'is-invalid' : ''}`} id="Inputquantity" placeholder="Quantité" />
                                        {formErrors.quantity && <p className="text-danger">{formErrors.quantity[0]}</p>}
                                    </div>
                                </div>

                            </div>
                            <div class="float-right">
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> {" "}
                                            En cours...
                                        </>
                                    ) : (
                                        "Modifier"
                                    )}
                                </button>
                                <button type="button" class="btn btn-secondary"  onClick={cancelEdit}>
                                    Annuler
                                </button>
                            </div><br/>
                        </form>
                </div>
        </div>
    </>
}
