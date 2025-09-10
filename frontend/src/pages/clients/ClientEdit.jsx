import { useEffect, useRef, useState } from "react";
import { useClients } from "../../context/ClientContext";
import { validateClient } from "../../validators/Validator.js";

export default function ClientEdit({ clt ,cancelEdit }){

    const [client, setClient] = useState({});
    const [formErrors, setFormErrors] = useState({});
    const { updateClient } = useClients();
    const [updateMessage, setUpdateMessage] = useState(null);
    const nameInputRef = useRef();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setClient(clt);
        nameInputRef.current?.focus();
    }, [clt]);

    const handleChange = (e) => {
        setClient({ ...client, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        const errors = validateClient(client);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = await updateClient(client.id, client);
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
                <div className="card-header"><h3>Modifier Client</h3></div>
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
                                        <input ref={nameInputRef} value={client.name || ""} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
                                        {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="InputEmail">Email address</label>
                                        <input value={client.email} onChange={handleChange}  name="email" type="email" className={`form-control ${formErrors.email ? 'is-invalid' : ''}`} id="InputEmail" placeholder="Email" />
                                        {formErrors.email && <p className="text-danger">{formErrors.email[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-2">
                                    <div className="form-group">
                                        <label htmlFor="InputPhone">Tel</label>
                                        <input value={client.phone} onChange={handleChange}  name="phone" type="text" className={`form-control ${formErrors.phone ? 'is-invalid' : ''}`} id="InputPhone" placeholder="Tel" />
                                        {formErrors.phone && <p className="text-danger">{formErrors.phone[0]}</p>}
                                    </div>
                                </div>
                                <div className="col-sm-3">
                                    <div className="form-group">
                                        <label htmlFor="InputAddress">Address</label>
                                        <input value={client.address} onChange={handleChange}  name="address" type="text" className={`form-control ${formErrors.address ? 'is-invalid' : ''}`} id="InputAddress" placeholder="Address" />
                                        {formErrors.address && <p className="text-danger">{formErrors.address[0]}</p>}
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
                                        "Modifier"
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
