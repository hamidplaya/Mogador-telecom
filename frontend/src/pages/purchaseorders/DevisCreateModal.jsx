//DevisCreateModal.jsx
import { useEffect, useState } from "react";
import { usePurchaseOrders } from "../../context/PurchaseOrdersContext";

export default function DevisCreateModal({ show, onClose, purchaseOrder }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { createDevisFromPO } = usePurchaseOrders();

  if (!show) return null;

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await createDevisFromPO(purchaseOrder.id);
      if (res.errors) {
        setError(res.errors);
      } else {
        // يمكنك إعادة التوجيه لصفحة Devis أو إظهار رسالة
        // window.location = `/devis/${res.data.id}`; // خيار
        onClose();
      }
    } catch (err) {
      setError(err.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Créer Devis depuis la commande #{purchaseOrder.number}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <p>Vous êtes sur le point de créer un devis à partir de cette commande.</p>

            <h6>Récapitulatif:</h6>
            <ul>
              <li>Commande : <strong>{purchaseOrder.number}</strong></li>
              <li>Client : <strong>{purchaseOrder.project?.client?.name || purchaseOrder.client?.name || '—'}</strong></li>
              <li>Items : <strong>{purchaseOrder.items_count}</strong></li>
              <li>Total HT : <strong>{purchaseOrder.total_ht}</strong></li>
            </ul>

            {error && <div className="alert alert-danger">{String(error)}</div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={handleCreate} disabled={loading}>
              {loading ? 'Création en cours...' : 'Créer le Devis'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
