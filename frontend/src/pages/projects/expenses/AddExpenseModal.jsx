//AddExpenseModal.jsx
import { useState, useEffect } from "react";
import { useExpenses } from "../../../context/ExpensesContext";
//import { axiosClient } from "../../../api/axios";
import { validateProjectExpense } from "../../../validators/Validator";
//import { Route_Api_projects } from "../../../router";

export default function AddExpenseModal({
    show,
    onClose,
    project = null,
    expense = null,
    isEditing = false,
    onAdded,
    advance_id = null,
}) {
  const { fetchExpenses,addExpense,updateExpense } = useExpenses();
  const [loading, setLoading] = useState(false);
  const initialState = {
        //project_id: selectedProject?.id || "",
        title: "",
        type: "",
        amount: "",
        description: "",
        expense_date: new Date().toISOString().slice(0, 10),
  };
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState(null);
  const [addMessage, setAddMessage] = useState(null);
  const [addErrorsMessage, setAddErrorsMessage] = useState(null);
  const [formErrors, setFormErrors] = useState({});

    /* Populate form when editing an expense or when project changes */
    useEffect(() => {
        if (show) {
            if (isEditing && expense) {
                setForm({
                    id: expense.id,
                    project_id: expense.project_id,
                    title: expense.title || "",
                    type: expense.type || "",
                    amount: expense.amount || "",
                    description: expense.description || "",
                    expense_date: expense.expense_date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
                });
            } else if (project) {
                setForm({
                    ...initialState,
                    project_id: project.id || "",
                });
            } else {
                setForm(initialState);
            }
            /* Set advance_id if provided */
            if (advance_id) {
                setForm((prevForm) => ({
                    ...prevForm,
                    advance_id: advance_id,
                }));
            }
            setErrors(null);
            setFormErrors({});
            setAddMessage(null);
        }
    }, [show, isEditing, expense, project, advance_id]);

  /* Handle input changes */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

   /* Handle form submission */
  const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateProjectExpense(form);
        if (Object.keys(validationErrors).length > 0) {
            setFormErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            let response;
            if (isEditing) {
                response = await updateExpense(form.id, form);
            } else {
                response = await addExpense({ ...form, project_id: project.id });
            }

            if (response.errors) {
                setAddErrorsMessage(response.errors);
            } else {
                setAddMessage(response.message);
                onAdded(response.message);
                onClose();
                setForm(initialState);
            }
        } catch (error) {
            setErrors(error.response?.data?.message || "Erreur inconnue");
        } finally {
            setLoading(false);
        }
 };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow-lg">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
                {isEditing ? "✏️ Modifier Dépense" : "➕ Ajouter Dépense"}{" "}
                {project ? (
                    <> pour le projet <span className="text-primary">#{project?.name || ""}</span></>
                ) : (
                    ""
                )}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {errors && (
                <div className="alert alert-danger">
                    {typeof error === "string" ? errors : JSON.stringify(errors)}
                </div>
            )}
            {addMessage && <div className="alert alert-success">{addMessage}</div>}
            {addErrorsMessage && <div className="alert alert-danger">{addErrorsMessage}</div>}
            <div className="mb-2">
              <label className="form-label">Projet</label>
              <input
                type="text"
                name="project_name"
                className="form-control"
                value={project?.name|| ""}
                disabled
              />
              {formErrors.project_id && <p className="text-danger">{formErrors.project_id[0]}</p>}
            </div>
            <div className="mb-2">
                <label className="form-label">Type</label>
                <select
                    value={form.type}
                    onChange={handleChange}
                    name="type"
                    placeholder="Type"
                    className={`form-control ${formErrors.type ? 'is-invalid' : ''}`}
                >
                    <option value={""}></option>
                    <option value={"Service"}>Service</option>
                    <option value={"Equipment"}>Equipment</option>
                    <option value={"Material"}>Material</option>
                    <option value={"Transport"}>Transport</option>
                    <option value={"Other"}>Other</option>
                </select>
                {formErrors.type && <p className="text-danger">{formErrors.type[0]}</p>}
            </div>

            <div className="mb-2">
              <label className="form-label">Titre</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
              />
              {formErrors.title && <p className="text-danger">{formErrors.title[0]}</p>}
            </div>

            <div className="mb-2">
              <label className="form-label">Montant</label>
              <input
                type="number"
                name="amount"
                className={`form-control ${formErrors.amount ? 'is-invalid' : ''}`}
                value={form.amount}
                onChange={handleChange}
              />
              {formErrors.amount && <p className="text-danger">{formErrors.amount[0]}</p>}
            </div>

            <div className="mb-2">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="expense_date"
                className={`form-control ${formErrors.expense_date ? 'is-invalid' : ''}`}
                value={form.expense_date}
                onChange={handleChange}
              />
              {formErrors.expense_date && <p className="text-danger">{formErrors.expense_date[0]}</p>}
            </div>

            <div className="mb-2">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
                value={form.description}
                onChange={handleChange}
              ></textarea>
              {formErrors.description && <p className="text-danger">{formErrors.description[0]}</p>}
            </div>
          </div>

          <div className="modal-footer">
            <button
              className="btn btn-secondary"
              //onClick={onClose}
              onClick={() => {onClose(); setAddErrorsMessage(null);}}
              disabled={loading}
            >
              Annuler
            </button>
            <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={loading}
            >
            {loading
                ? isEditing
                ? "⏳ Modification..."
                : "⏳ Ajout..."
                : isEditing
                ? "Modifier"
                : "Ajouter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
