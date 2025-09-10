import { useEffect, useState } from "react";
import { useTechniciens } from "../../context/TechnicienContext.";

export default function TechnicienAdd(){
    const { addTechnicien } = useTechniciens();
    const [technicien, setTechnicien] = useState({
        name: "",
        type_level: "",
        email: "",
        phone: "",
        address: ""
    });
    const [addMessage, setAddMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false); //  حالة التحميل

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTechnicien((prev) => ({
        ...prev,
        [name]: value,
        }));
    };

    // تصفير الحقول
    const emptyTechnicien = ()=>{
        // هنا يمكنك إعادة التوجيه أو تصفير الحقول
            setTechnicien({
                name: "",
                type_level: "",
                email: "",
                phone: "",
                address: ""
            });
    }
    const handleform = async (e)=>{
        e.preventDefault();
        setIsLoading(true); //  ابدأ التحميل
        const { message, errors } = await addTechnicien(technicien);
        if (errors) {
            setFormErrors(errors); // احفظ الأخطاء في State
        } else {
            setFormErrors({});
            emptyTechnicien();
        }
        if (message)  setAddMessage(message);
        setIsLoading(false); // أوقف التحميل

    }
     // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (addMessage) {
            const timer = setTimeout(() => {
                setAddMessage(null);
            }, 2000); // 2 ثانية = 2000 ملي ثانية
            return () => clearTimeout(timer); // تنظيف الـ timer إذا تغيّر
        }
    }, [addMessage]);

    return <>

            <div className="card">
                <div className="card-header"><h3>Ajouter Technicien</h3></div>
                <div className="card-body">
                {addMessage && (
                    <div className="alert alert-success" role="alert">
                        {addMessage}
                    </div>
                )}
                <form onSubmit={handleform} className="forms-sample">
                    <div className="row">
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="InputName">Name</label>
                                <input value={technicien.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
                                {formErrors.name && <p className="text-danger">{formErrors.name[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="Inputtype_level">Type</label>
                                <select value={technicien.type_level} onChange={handleChange} name="type_level" className={`form-control ${formErrors.type_level ? 'is-invalid' : ''}`} id="Inputtype_level">
                                    <option value={""}></option>
                                    <option value={"junior"}>Junior</option>
                                    <option value={"mid"}>mid</option>
                                    <option value={"senior"}>Senior</option>
                                </select>
                                {formErrors.type_level && <p className="text-danger">{formErrors.type_level[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="InputEmail">Email address</label>
                                <input value={technicien.email} onChange={handleChange}  name="email" type="email" className={`form-control ${formErrors.email ? 'is-invalid' : ''}`} id="InputEmail" placeholder="Email" />
                                {formErrors.email && <p className="text-danger">{formErrors.email[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-2">
                            <div className="form-group">
                                <label htmlFor="InputPhone">Tel</label>
                                <input value={technicien.phone} onChange={handleChange}  name="phone" type="text" className={`form-control ${formErrors.phone ? 'is-invalid' : ''}`} id="InputPhone" placeholder="Tel" />
                                {formErrors.phone && <p className="text-danger">{formErrors.phone[0]}</p>}
                            </div>
                        </div>
                        <div className="col-sm-3">
                            <div className="form-group">
                                <label htmlFor="InputAddress">Address</label>
                                <input value={technicien.address} onChange={handleChange}  name="address" type="text" className={`form-control ${formErrors.address ? 'is-invalid' : ''}`} id="InputAddress" placeholder="Address" />
                                {formErrors.address && <p className="text-danger">{formErrors.address[0]}</p>}
                            </div>
                        </div>

                    </div>
                    <div className="float-right">
                        <button type="submit" className="btn btn-primary" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> {" "}
                                    En cours...
                                </>
                            ) : (
                                "Ajouter"
                            )}
                        </button>
                    </div><br/>
                </form>
                </div>
            </div>


    </>
}
