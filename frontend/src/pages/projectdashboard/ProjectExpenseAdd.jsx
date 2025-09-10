import { useEffect, useState } from "react";
import { validateProjectExpense } from "../../validators/Validator.js";
import { useProjectDashboard } from "../../context/ProjectDashboarContext.jsx";
import TechnicianAutocomplete from "../autocomplete/TechnicianAutocomplete.jsx";
import { useParams } from "react-router-dom";

export default function ProjectExpenseAdd({ editMode = false, expenseToEdit = null, onCancelEdit }){

    const { projectId } = useParams();
    const { addProjectExpense ,updateProjectExpense,refreshStats} = useProjectDashboard();
    const initialExpense = {
        type: "Other",
        expense_date : "",
        project_id: projectId,
        description: "",
        title: "",
        amount: "",
    };
    const [expense, setExpense] = useState(initialExpense);
    const [addMessage, setAddMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);


    useEffect(() => {
        if (editMode && expenseToEdit) {
            setExpense(expenseToEdit);
        } else {
            setExpense(initialExpense); // ← تفريغ النموذج عند الخروج من التعديل
        }
    }, [editMode, expenseToEdit]);

    const handleChange = (e) => {
        setExpense({ ...expense, [e.target.name]: e.target.value });
    };
    const handleform = async (e) => {
        e.preventDefault();
        // استدعاء التحقق المحلي
        const errors = validateProjectExpense(expense);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return; // لا تكمل الإرسال إذا هناك أخطاء محلية
        }
        let response;
        if (editMode) {
            response = await updateProjectExpense(expense.id, expense);
        } else {
            response = await addProjectExpense(expense);
        }
        setIsSubmitting(true);
        const { message, errors: apiErrors } = response;
        if (apiErrors) {
            setFormErrors(apiErrors);
            setErrorMessage(apiErrors);
        } else {
            setFormErrors({});
            setErrorMessage(null);
            refreshStats();
            setExpense(initialExpense);
            setAddMessage(message);
            if (editMode && typeof onCancelEdit === 'function') {
                onCancelEdit(); // ← إغلاق وضع التعديل بعد نجاح العملية
            }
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

    return (
        <div className="card">
                <div className="card-header">
                    <h3 className="col col-sm-2">Ajout Dépenses : </h3>

                </div>
                <div className="card-body">
                    {errorMessage && (
                        <div className="alert alert-warning alert-dismissible fade show" role="alert">
                            {typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Une erreur inconnue est survenue'}
                            <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
                        </div>
                    )}
                {addMessage && <div className="alert alert-success">{addMessage}</div>}
                    <form onSubmit={handleform} className="forms-sample">
                        <div className="row">
                            <div className="col-sm-3">
                                <div className="form-group">
                                        <label htmlFor="Inputtype">Type</label>
                                        <select value={expense.type} onChange={handleChange} name="type" className={`form-control ${formErrors.type ? 'is-invalid' : ''}`} id="Inputtype" placeholder="Type">
                                            <option value={"Service"}>Service</option>
                                            <option value={"Equipment"}>Equipment</option>
                                            <option value={"Material"}>Material</option>
                                            <option value={"Transport"}>Transport</option>
                                            <option value={"Other"}>Other</option>
                                        </select>
                                        {formErrors.type && <p className="text-danger">{formErrors.type[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-3">
                                <div className="form-group">
                                    <label htmlFor="Inputexpense_date">Date</label>
                                    <input value={expense.expense_date} onChange={handleChange} name="expense_date" type="date" className={`form-control ${formErrors.expense_date ? 'is-invalid' : ''}`} id="Inputexpense_date" placeholder="Date" />
                                    {formErrors.expense_date && <p className="text-danger">{formErrors.expense_date[0]}</p>}
                                </div>
                            </div>
                             <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputdescription">Description</label>
                                    <textarea rows="4" value={expense.description} onChange={handleChange} name="description" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} id="Inputdescription" placeholder="Description" />
                                    {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-2">
                                <div className="form-group">
                                    <label htmlFor="Inputtitle">Titre</label>
                                    <input value={expense.title} onChange={handleChange}  name="title" type="text" className={`form-control ${formErrors.title ? 'is-invalid' : ''}`} id="Inputtitle" placeholder="Titre" />
                                    {formErrors.title && <p className="text-danger">{formErrors.title[0]}</p>}
                                </div>
                            </div>
                            <div className="col-sm-4">
                                <div className="form-group">
                                    <label htmlFor="Inputamount">Montant</label>
                                    <input value={expense.amount} onChange={handleChange} name="amount" type="number" className={`form-control ${formErrors.amount ? 'is-invalid' : ''}`} id="Inputamount" placeholder="Montant" />
                                    {formErrors.amount && <p className="text-danger">{formErrors.amount[0]}</p>}
                                </div>
                            </div>


                        </div>
                        <div className="float-right">

                            <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                                {isSubmitting ? "En cours..." : editMode ? "Modifier" : "Ajouter"}
                            </button>

                            {editMode && (
                                <button type="button" className="btn btn-secondary ml-2" onClick={onCancelEdit}>
                                    Annuler
                                </button>
                            )}

                        </div><br/>
                    </form>

                </div>
            </div>

    )
}
