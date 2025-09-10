import { useEffect, useRef, useState } from "react";
import { useTechniciens } from "../../context/TechnicienContext.";

export default function TechnicienEdit({ tch ,cancelEdit }){

    const [technicien, setTechnicien] = useState({});
    const [formErrors, setFormErrors] = useState({});
    const { updateTechnicien } = useTechniciens();
    const [updateMessage, setUpdateMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false); //  حالة التحميل
      // الخطوة الجديدة:
    const nameInputRef = useRef(null);

    useEffect(() => {
        setTechnicien(tch);
        // ركز على حقل الاسم عند تحميل العميل
        if (nameInputRef.current) {
            nameInputRef.current.focus();
        }
    }, [tch]);

    const handleChange = (e) => {
        setTechnicien({
        ...technicien,
        [e.target.name]: e.target.value
        });
    };

    const handleform = async (e)=>{
        e.preventDefault();
        setIsLoading(true); //  ابدأ التحميل
        const { message,errors } = await updateTechnicien(technicien.id, technicien);
        if (errors) {
            setFormErrors(errors); // احفظ الأخطاء في State
        } else {
            setFormErrors({});
            if (message) {
                setUpdateMessage(message);
                // بعد نجاح التحديث، أرجع للوضع add
                setTimeout(() => {
                    cancelEdit();
                }, 2000); // ينتظر 2 ثانية قبل الرجوع
            }
        }
        setIsLoading(false); // أوقف التحميل
    }
    // اجعل الرسالة تختفي بعد 1 دقيقة
    useEffect(() => {
        if (updateMessage) {
            const timer = setTimeout(() => {
                setUpdateMessage(null);
            }, 5000); // 5 ثانية = 5000 ملي ثانية
            return () => clearTimeout(timer); // تنظيف الـ timer إذا تغيّر
        }
    }, [updateMessage]);

    return <>
        <div className="card">
                <div className="card-header"><h3>Modifier Technicien</h3></div>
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
                                        <input ref={nameInputRef} value={technicien.name} onChange={handleChange} name="name" type="text" className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} id="InputName" placeholder="Name" />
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
                            <div class="float-right">
                                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                    {isLoading ? (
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
