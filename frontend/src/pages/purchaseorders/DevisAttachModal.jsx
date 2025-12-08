//DevisAttachModal.jsx
import { useEffect, useState } from "react";
import { usePurchaseOrders } from "../../context/PurchaseOrdersContext";

export default function DevisAttachModal({ show, onClose, onSelect, purchase_order_id }) {
    const { attachDevis,freedevis,getFreeDevis } = usePurchaseOrders();
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [search, setSearch] = useState("");

    // Charger les devis uniquement à l’ouverture
    useEffect(() => { if (show) getFreeDevis(); }, [show, getFreeDevis,purchase_order_id]);

    const handleAttach = async (devisId) => {
        setLoading(true);
        setErrorMessage(null);

        try {

            let data;
            if (purchase_order_id) {
                // إذا كانت الفاتورة موجودة مسبقًا (edit mode)
                data = await attachDevis({  purchase_order_id: purchase_order_id,devis_id: devisId });
                onSelect(data)
            } else {
                // إذا كانت الفاتورة جديدة ولم يتم حفظها بعد
                //data = await attachDevis({ devis_id: devisId });
                console.log(data);
            }

            //if (onSuccess) onSuccess();
        } catch (error) {
            //console.error(error);
            setErrorMessage(error.response?.data?.message || error.message || "Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content shadow">
                    <div className="modal-header bg-dark text-white">
                        <h5 className="modal-title">Associer un Devis</h5>
                        <button className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body">
                        <table className="table table-hover">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Numéro</th>
                                    <th>Date</th>
                                    <th>Client</th>
                                    <th>Total TTC</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {freedevis && freedevis.length > 0 ? freedevis.map((d) => (
                                    <tr
                                        key={d.id}
                                        /*style={{ cursor: "pointer" }}
                                        onClick={() => onSelect(d)}*/
                                    >
                                        <td>{d.id}</td>
                                        <td>{d.number}</td>
                                        <td>{d.date}</td>
                                        <td>{d.client?.name || "-"}</td>
                                        <td className="fw-bold text-primary">{d.total_ttc}</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-primary"
                                                disabled={loading}
                                                onClick={() => handleAttach(d.id)}
                                            >
                                                {loading ? "Associer..." : "Associer"}
                                            </button>
                                        </td>
                                    </tr>
                                                )) : (
                                    <tr>
                                        <td colSpan="6" className="text-center text-muted py-3">Aucun devis trouvé.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" onClick={onClose}>
                            Fermer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
