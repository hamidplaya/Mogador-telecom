// SelectInvoiceModal.jsx
import { useEffect, useState, useCallback } from "react";
import { usePayments } from "../../context/PaymentContext";
import { debounce } from "lodash";

export default function SelectInvoiceModal({ show, onClose, onSelect }) {
  const { invoices, getInvoices } = usePayments();
  const [search, setSearch] = useState("");

  /** -------------------- 🔎 Debounced Search -------------------- */
  const fetchInvoicesDebounced = useCallback(
    debounce((term) => {
      getInvoices(term, 1);
    }, 400),
    [getInvoices]
  );

  useEffect(() => {
    if (show) {
      fetchInvoicesDebounced(search);
    }
    return () => fetchInvoicesDebounced.cancel();
  }, [search, show, fetchInvoicesDebounced]);

  /** -------------------- 🔄 Reset state on modal close -------------------- */
  const handleClose = useCallback(() => {
    setSearch("");
    onClose?.();
  }, [onClose]);

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">

          {/* Header */}
          <div className="modal-header bg-primary text-white rounded-top-4">
            <h5 className="modal-title fw-bold">
              <i className="ik ik-file-text me-2"></i> Sélectionner une Facture
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={handleClose}
            />
          </div>

          {/* Body */}
          <div className="modal-body">
            <div className="input-group mb-3">
              <span className="input-group-text bg-light">🔎</span>
              <input
                type="text"
                className="form-control"
                placeholder="Rechercher par numéro, projet ou client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {invoices.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune facture trouvée.
              </p>
            ) : (
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Numéro</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Total</th>
                    <th>Payé</th>
                    <th>Reste</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, idx) => {
                    const remaining = inv.total_amount - (inv.payments_sum_amount || 0);
                    return (
                      <tr key={inv.id}>
                        <td>{idx + 1}</td>
                        <td>{inv.number}</td>
                        <td>{new Date(inv.date).toLocaleDateString()}</td>
                        <td>{inv.devis[0]?.project?.client?.name || "—"}</td>
                        <td>{parseFloat(inv.total_amount).toLocaleString()}</td>
                        <td>{inv.payments_sum_amount || 0}</td>
                        <td>{remaining}</td>
                        <td>
                          <span
                            className={`badge bg-${
                              inv.status === "Paid"
                                ? "success"
                                : inv.status === "Draft"
                                ? "secondary"
                                : "warning"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => {onSelect(inv);}}
                          >
                            <i className="ik ik-check"></i> Choisir
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={handleClose}>
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
