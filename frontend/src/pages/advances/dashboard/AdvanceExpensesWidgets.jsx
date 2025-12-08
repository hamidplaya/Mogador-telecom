//AdvanceExpensesWidgets.jsx
import React from "react";

export default function AdvanceExpensesWidgets({ totals, loading }) {
  const { AmountGiven, Amount, Remaining } = totals;

  const percentUsed =
    AmountGiven > 0 ? ((Amount / AmountGiven) * 100).toFixed(1) : 0;

  return (
    <div className="row g-3 mb-3">

      {/* Montant de l'Avance */}
      <div className="col-md-3 col-sm-6">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Avance Donnée</h6>
              <h4 className="fw-bold mb-0">
                {loading ? "…" : `${AmountGiven} DH`}
              </h4>
            </div>
            <div
              className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: "50px", height: "50px" }}
            >
              <i className="ik ik-credit-card"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Total Dépensé */}
      <div className="col-md-3 col-sm-6">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Total Dépensé</h6>
              <h4 className="fw-bold mb-0">
                {loading ? "…" : `${Amount} DH`}
              </h4>
            </div>
            <div
              className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: "50px", height: "50px" }}
            >
              <i className="ik ik-shopping-cart"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Restant */}
      <div className="col-md-3 col-sm-6">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Restant</h6>
              <h4 className="fw-bold mb-0">
                {loading ? "…" : `${Remaining} DH`}
              </h4>
            </div>
            <div
              className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: "50px", height: "50px" }}
            >
              <i className="ik ik-pocket"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Taux d'utilisation */}
      <div className="col-md-3 col-sm-6">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Taux d'utilisation</h6>
              <h4 className="fw-bold mb-0">
                {loading ? "…" : `${percentUsed}%`}
              </h4>
            </div>
            <div
              className="bg-info text-white rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: "50px", height: "50px" }}
            >
              <i className="ik ik-pie-chart"></i>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
