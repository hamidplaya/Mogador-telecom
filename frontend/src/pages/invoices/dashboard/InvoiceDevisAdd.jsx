//InvoiceDevisAdd.jsx

import { useState, useEffect } from "react";
import { useInvoiceDashboard } from "../../../context/InvoiceDashboardContext";

export default function InvoiceDevisAdd({ invoice, onClose,onSuccess, invoiceid }) {
    const { freedevis, refreshRelations, refreshStats, attachDevis, refreshFreedevis } = useInvoiceDashboard();
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        refreshFreedevis(); // تحميل الـ devis الحرة عند فتح المودال
    }, []);

    const handleAttach = async (devisId) => {
        setLoading(true);
        setErrorMessage(null);

        try {

            let data;
            if (invoiceid) {
                // إذا كانت الفاتورة موجودة مسبقًا (edit mode)
                data = await attachDevis({ devis_id: devisId, invoiceId: invoiceid });
            } else {
                // إذا كانت الفاتورة جديدة ولم يتم حفظها بعد
                data = await attachDevis({ devis_id: devisId });
            }
            //console.log("Devis ajouté:", data);
            // تحديث البيانات بعد الإضافة
            refreshRelations();
            refreshStats();
            refreshFreedevis();

            if (onSuccess) onSuccess();
        } catch (error) {
            //console.error(error);
            setErrorMessage(error.response?.data?.message || error.message || "Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    // ✅ فلترة النتائج حسب البحث
    const filteredDevis = freedevis?.free_devis?.filter((d) => {
        const keyword = search.toLowerCase();
        return (
            d.number?.toLowerCase().includes(keyword) ||
            d.project?.name?.toLowerCase().includes(keyword) ||
            d.status?.toLowerCase().includes(keyword) ||
            d.project?.client?.name?.toLowerCase().includes(keyword)
        );
    }) || [];

    return (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-xl modal-dialog-centered" role="document">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">
                            Associer un devis à la Facture #{invoice?.number}
                        </h5>
                        <button
                            type="button"
                            className="close"
                            onClick={onClose}
                            aria-label="Close"
                        >
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>

                    <div className="modal-body">
                        {errorMessage && <p className="text-danger">{errorMessage}</p>}

                        {!freedevis ? (
                            <p>⏳ Chargement des devis disponibles...</p>
                        ) : freedevis.free_devis.length === 0 ? (
                            <p className="text-muted">Aucun devis disponible.</p>
                        ) : (
                            <>
                                {/* ✅ حقل البحث */}
                                <div className="form-group mb-3">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="🔎 Rechercher par numéro, projet ou client..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>

                                <table className="table table-bordered table-hover">
                                    <thead className="thead-light">
                                        <tr>
                                            <th>#</th>
                                            <th>Numéro</th>
                                            <th>Projet</th>
                                            <th>Client</th>
                                            <th>Montant</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDevis.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center text-muted">
                                                    Aucun résultat trouvé.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredDevis.map((d, index) => (
                                                <tr key={d.id}>
                                                    <td>{index + 1}</td>
                                                    <td>{d.number}</td>
                                                    <td>{d.project?.name}</td>
                                                    <td>{d.project?.client?.name}</td>
                                                    <td>{d.total_amount} DH</td>
                                                    <td>{d.status}</td>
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
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
