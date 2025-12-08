//FinishModal.jsx
import React from "react";

export default function FinishModal({
  show,
  voucher,
  date,
  onChangeDate,
  onClose,
  onConfirm,
}) {
  if (!show || !voucher) return null;

  return (
    <div
      className="modal fade show"
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.4)" }}
    >
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Terminer le Bon #{voucher.id}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label">Date de fin</label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => onChangeDate(e.target.value)}
              />
            </div>
            <p className="text-muted">
              Cette opération va marquer ce Bon comme{" "}
              <span className="badge bg-success">Terminé</span>.
            </p>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button
              className="btn btn-success"
              onClick={() => onConfirm(voucher.id, date)}
            >
              Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
