//DevisSelectModal.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { useInvoiceDashboard } from "../../context/InvoiceDashboardContext";

export default function DevisSelectModal({ show, onClose, onSelect }) {
  const { freedevis, refreshFreedevis } = useInvoiceDashboard();
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [search, setSearch] = useState("");

  // Charger les devis uniquement à l’ouverture
  useEffect(() => { if (show) refreshFreedevis(); }, [show, refreshFreedevis]);

  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  }, []);

  const handleClose = useCallback(() => {
    setSelectedIds(new Set());
    setSearch("");
    onClose();
  }, [onClose]);

  const handleConfirm = useCallback(() => {
    const selected = freedevis?.free_devis?.filter((d) => selectedIds.has(d.id)) ?? [];
    onSelect(selected);
    handleClose();
  }, [selectedIds, freedevis, onSelect, handleClose]);

  const filteredList = useMemo(() => {
    const keyword = search.toLowerCase();
    return freedevis?.free_devis?.filter((d) =>
      [d.number, d.project?.name, d.status, d.project?.client?.name]
        .some((f) => f?.toLowerCase().includes(keyword))
    ) ?? [];
  }, [freedevis, search]);

  const total = useMemo(
    () => filteredList.reduce((sum, d) => sum + (parseFloat(d.total_amount) || 0), 0),
    [filteredList]
  );

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header bg-primary text-white rounded-top-4">
            <h5 className="modal-title fw-bold"><i className="ik ik-file-text me-2"></i> Sélectionner des Devis</h5>
            <button type="button" className="btn-close btn-close-white" onClick={handleClose}></button>
          </div>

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

            <div className="table-responsive">
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th></th>
                    <th>Numéro</th>
                    <th>Projet</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredList.length > 0 ? filteredList.map((devis) => (
                    <tr key={devis.id}>
                      <td className="text-center">
                        <input type="checkbox" checked={selectedIds.has(devis.id)} onChange={() => toggleSelect(devis.id)} />
                      </td>
                      <td>{devis.number}</td>
                      <td>{devis.project?.name}</td>
                      <td>{devis.project?.client?.name}</td>
                      <td>{devis.date}</td>
                      <td>{parseFloat(devis.total_amount).toLocaleString()} DH</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-3">Aucun devis trouvé.</td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="table-light fw-bold">
                  <tr>
                    <td colSpan="5" className="text-end">Total :</td>
                    <td>{total.toLocaleString()} DH</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={handleClose}>Annuler</button>
            <button className="btn btn-primary" onClick={handleConfirm} disabled={selectedIds.size === 0}>Confirmer la sélection</button>
          </div>
        </div>
      </div>
    </div>
  );
}
