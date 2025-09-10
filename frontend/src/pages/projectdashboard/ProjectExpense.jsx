import { useCallback, useState } from "react";
import { useProjectDashboard } from "../../context/ProjectDashboarContext";

export default function ProjectExpense({onEditExpense }){

    const { projectExpenses, loading,deleteProjectExpense,refreshStats } = useProjectDashboard();
    const [errorMessage, setErrorMessage] = useState(null);
    const [addMessage, setAddMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [expenseIdToDelete, setExpenseIdToDelete] = useState(null);

    const handleedit = (e, expense) => {
        e.preventDefault();
        onEditExpense(expense);
    };
     /* trash click */
    const handleTrashClick = useCallback((id) => {
        setExpenseIdToDelete(id);
        setShowModal(true);
    }, []);
    /* confirm delete */
    const confirmDelete = async () => {
        try {
            const { message, errors: apiErrors } = await deleteProjectExpense(expenseIdToDelete);
            if (apiErrors) {
                setErrorMessage(apiErrors);
            } else {
                setErrorMessage(null);
                setAddMessage(message);
                refreshStats();
            }
            setShowModal(false);
            setExpenseIdToDelete(null);
        } catch (error) {
            if (error.response?.status === 403) {
                setErrorMessage(error.response.data.message); // تخزين الرسالة
            } else {
                setErrorMessage( error );
            }
            setShowModal(false);
        }
    };
    /* cancel Delete */
    const cancelDelete = () => {
        setShowModal(false);
        setExpenseIdToDelete(null);
    };


     // imprimer :
    const handleDownloadPdf = () => {
        /*const columns = ["#", "Numéro", "Date", "Montant Total", "Status"];
        const rows = projects.map(t => [
            t.id,
            t.number,
            t.date,
            t.total_amount,
            t.status,
        ]);

        exportTablePdf("Liste des Projects", columns, rows);*/
    };

    return <>
        {errorMessage && (
            <div className="alert alert-warning alert-dismissible fade show" role="alert">
                {typeof errorMessage === 'string'
                    ? errorMessage
                    : errorMessage?.message || 'Une erreur inconnue est survenue'}
                <button type="button" className="btn-close" onClick={() => setErrorMessage(null)}></button>
            </div>
        )}
        {addMessage && <div className="alert alert-success">{addMessage}</div>}
        <div className="table-responsive">
            <table className="table table-hover">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Title </th>
                        <th>Description</th>
                        <th>Montant</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                        <td colSpan="7" className="text-center">
                            <div className="spinner-border text-primary" role="status">
                            <span className="sr-only">Loading...</span>
                            </div>
                        </td>
                        </tr>
                    ) : projectExpenses?.ProjectExpense?.length > 0 ? (
                        projectExpenses.ProjectExpense.map((c) => (
                        <tr key={c.id}>
                            <th scope="row">{c.id}</th>
                            <td>{c.expense_date}</td>
                            <td>{c.type}</td>
                            <td>{c.title}</td>
                            <td>{c.description}</td>
                            <td>{c.amount}</td>
                            <td>
                            <>
                                <a onClick={(e) => handleedit(e, c)} href="#!">
                                <i className="ik ik-edit f-16 mr-15 text-green"></i>
                                </a>
                                <a
                                href="#"
                                className="ik ik-trash-2 f-16 text-red"
                                onClick={() => handleTrashClick(c.id)}
                                ></a>
                            </>
                            </td>
                        </tr>
                        ))
                    ) : (
                        <tr>
                        <td colSpan="7" className="text-center">Aucune dépense trouvée.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className="col-sm-2 float-left">
                <button onClick={handleDownloadPdf} className="btn btn-primary">
                    Imprimer
                </button>
            </div>

        </div>
        {/* Modal Confirmation */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" role="dialog">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Confirmation</h5>
                        <button
                        type="button"
                        className="close"
                        onClick={cancelDelete}
                        aria-label="Close"
                        >
                        <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div className="modal-body">
                        <p>Êtes-vous sûr de vouloir supprimer ce Dépense ?</p>
                    </div>
                    <div className="modal-footer">
                        <button onClick={confirmDelete} className="btn btn-danger">
                        Oui, Supprimer
                        </button>
                        <button onClick={cancelDelete} className="btn btn-secondary">
                        Annuler
                        </button>
                    </div>
                    </div>
                </div>
                </div>
            )}
    </>
}
