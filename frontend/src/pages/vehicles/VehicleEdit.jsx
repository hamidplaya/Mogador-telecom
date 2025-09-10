import { useEffect, useRef, useState } from "react";
import { validateVehicle } from "../../validators/Validator.js";
import { useVehicles } from "../../context/VehicleContext.jsx";

export default function VehicleEdit({ clt ,cancelEdit }){

    const [vehicle, setVehicle] = useState({});
    const [formErrors, setFormErrors] = useState({});
    const { updateVehicle } = useVehicles();
    const [updateMessage, setUpdateMessage] = useState(null);
    const nameInputRef = useRef();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setVehicle(clt);
        nameInputRef.current?.focus();
    }, [clt]);

    const handleChange = (e) => {
        setVehicle({ ...vehicle, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        const errors = validateVehicle(vehicle);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await updateVehicle(vehicle.id, vehicle);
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
                <div className="card-header"><h3>Modifier Vehicle</h3></div>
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
                                        <input ref={nameInputRef} value={vehicle.name || ""} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
                                        {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="Inputlicense_plate">Immatriculation</label>
                                        <input value={vehicle.license_plate} onChange={handleChange}  name="license_plate" type="text" className={`form-control ${formErrors.license_plate ? 'is-invalid' : ''}`} id="Inputlicense_plate" placeholder="Immatriculation" />
                                        {formErrors.license_plate && <p className="text-danger">{formErrors.license_plate[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-4">
                                    <div className="form-group">
                                        <label htmlFor="Inputdescription">Description</label>
                                        <input value={vehicle.description} onChange={handleChange}  name="description" type="text" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                        {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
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

