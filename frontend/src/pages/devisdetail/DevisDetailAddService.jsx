
import { useEffect, useState } from "react";
import { validateDevisDetailAddService } from "../../validators/Validator.js";
import { useDevisDetails } from "../../context/DevisDetailContext.jsx";
import ServiceAutocomplete from "../autocomplete/ServiceAutocomplete.jsx";
import { axiosClient } from "../../api/axios.js";
import { Route_Api_Services } from "../../router/index.jsx";

export default function DevisDetailAddService({devisid, editData = null, onCancelEdit}){
    const { addDevisDetail,updateDevisDetail } = useDevisDetails();

    const InitialDevisDetail = {
        devis_id: null,
        item_type: "Service",
        item_id: "",
        quantity: "",
        unit_price: "",
    };

    const [devisDetail, setDevisDetail] = useState(InitialDevisDetail);
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    /* what i add */
    const [selectedService, setSelectedService] = useState(null);
    /* what i add */
    // تعيين devis_id و item_type عندما لا نكون في وضع التعديل

    // 👇 اجعل هذا هو useEffect الوحيد المسؤول عن تعيين initial values
    useEffect(() => {
        if (editData) {
            setDevisDetail({
                devis_id: editData.devis_id,
                item_type: editData.item_type,
                item_id: editData.item_id,
                quantity: editData.quantity,
                unit_price: editData.unit_price,
            });

            axiosClient.get(`${Route_Api_Services}?page=1&per_page=200`).then(res => {
                const allServices = res.data?.data || res.data;
                const found = allServices.find(s => s.id === editData.item_id);
                if (found) setSelectedService(found);
            });
        } else if (devisid) {
            setDevisDetail({
                devis_id: devisid,
                item_type: "Service",
                item_id: "",
                quantity: "",
                unit_price: "",
            });
        }
    }, [editData, devisid]);

    const handleChange = (e) => {
        setDevisDetail({ ...devisDetail, [e.target.name]: e.target.value });
    };
    /* what i add */
    const handleform = async (e) => {
        e.preventDefault();
        const errors = validateDevisDetailAddService(devisDetail);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        let result;

        if (editData) {
            result = await updateDevisDetail(editData.id, devisDetail);
        } else {
            result = await addDevisDetail(devisDetail);
        }

        if (result.errors) {
            setFormErrors(result.errors);
        } else {
            setFormErrors({});
            setAddMessage(result.message || 'Opération réussie.');
            setDevisDetail(InitialDevisDetail);
            setSelectedService(null);

            if (onCancelEdit) onCancelEdit();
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
                <div className="card-header"><h3>{editData ? "Modifier Service" : "Ajouter Service"}</h3></div>
                <div className="card-body">
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                <form onSubmit={handleform} className="forms-sample">
                    <div className="row">
                        <div className="col-sm-3">
                            <div className="position-relative form-group">
                                <label htmlFor="InputName">Name</label>
                                <ServiceAutocomplete
                                    value={selectedService?.name || ""}
                                    onSelect={(service) => {
                                        setDevisDetail({ ...devisDetail, item_id: service.id });
                                        setSelectedService(service);
                                    }}
                                />
                                {formErrors.item_id && <p className="text-danger">{formErrors.item_id[0]}</p>}
                            </div>
                        </div>

                        <div className="col-sm-2">
                            <div className="form-group">
                                <label htmlFor="Inputquantity">Qte</label>
                                <input value={devisDetail.quantity || ''} onChange={handleChange}  name="quantity" type="number" className={`form-control ${formErrors.quantity ? 'is-invalid' : ''}`} id="Inputquantity" placeholder="Qte" />
                                {formErrors.quantity && <p className="text-danger">{formErrors.quantity[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="Inputunit_price">prix unitaire</label>
                                <input value={devisDetail.unit_price  || ''} onChange={handleChange}  name="unit_price" type="number" className={`form-control ${formErrors.unit_price ? 'is-invalid' : ''}`} id="Inputunit_price" placeholder="prix unitaire" />
                                {formErrors.unit_price && <p className="text-danger">{formErrors.unit_price[0]}</p>}
                            </div>
                        </div>

                    </div>
                    <div className="float-right">
                        <button type="submit" disabled={isSubmitting } className="btn btn-primary">
                            {isSubmitting ? "En cours..." : (editData ? "Mettre à jour" : "Ajouter")}
                        </button>
                    </div><br/>
                </form>
                </div>
            </div>


    </>
}
