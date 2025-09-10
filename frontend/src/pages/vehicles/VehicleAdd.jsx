import { useEffect, useState } from "react";
import { validateVehicle } from "../../validators/Validator.js";
import { useVehicles } from "../../context/VehicleContext.jsx";

export default function VehicleAdd(){
    const { addVehicle } = useVehicles();
    const initialVehicle = {
        name: "",
        license_plate: "",
        description: "",
    };
    const [vehicle, setVehicle] = useState(initialVehicle);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        setVehicle({ ...vehicle, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        // استدعاء التحقق المحلي
        const errors = validateVehicle(vehicle);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return; // لا تكمل الإرسال إذا هناك أخطاء محلية
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await addVehicle(vehicle);
        if (apiErrors) {
            setFormErrors(apiErrors);
        } else {
            setFormErrors({});
            setVehicle(initialVehicle);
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
                <div className="card-header"><h3>Ajouter Vehicle</h3></div>
                <div className="card-body">
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                <form onSubmit={handleform} className="forms-sample">
                    <div className="row">
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="InputName">Name</label>
                                <input value={vehicle.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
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

