//SelectedEquipmentModal.jsx
import { useEffect, useState, useCallback } from "react";
import { debounce } from "lodash";
import { useDevisDetails } from "../../context/DevisDetailContext";

export default function SelectedEquipmentModal({ show, onClose, onSelect }) {
  const { equipments, getEquipments } = useDevisDetails();
  const [search, setSearch] = useState("");

  /** -------------------- 🔎 Debounced Search -------------------- */
  const fetchEquipmentsDebounced = useCallback(
    debounce((term) => {
      getEquipments(term, 1);
    }, 400),
    [getEquipments]
  );

  useEffect(() => {
    if (show) {
      fetchEquipmentsDebounced(search);
    }
    return () => fetchEquipmentsDebounced.cancel();
  }, [search, show, fetchEquipmentsDebounced]);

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
              <i className="ik ik-file-text me-2"></i> Sélectionner un Equipment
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
                placeholder="Rechercher par nom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {equipments.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune client trouvée.
              </p>
            ) : (
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Coût unitaire</th>
                    <th>Quantité</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {equipments.map((eq, idx) => {
                    return (
                      <tr key={eq.id}>
                        <td>{idx + 1}</td>
                        <td>{eq.name}</td>
                        <td>{eq.unit_cost}</td>
                        <td>{eq.quantity}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => {onSelect(eq);}}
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
