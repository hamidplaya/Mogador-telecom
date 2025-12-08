//AdvancesWidgets.jsx
import React from "react";

export default function AdvancesWidgets({ totals, loading }) {
  const { AmountGiven, Remaining } = totals;

  const percentUsed =
    AmountGiven > 0 ? ((AmountGiven - Remaining) / AmountGiven * 100).toFixed(1) : 0;

  return (
    <div className="row g-3 mb-3">

      {/* Total Amount Given */}
      <div className="col-md-4">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Montant Total Donné</h6>
              <h3 className="mb-0 fw-bold">
                {loading ? "…" : `${AmountGiven} DH`}
              </h3>
            </div>
            <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center"
              style={{ width: "50px", height: "50px" }}>
              <i className="ik ik-dollar-sign"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Remaining Total */}
      <div className="col-md-4">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Total Restant</h6>
              <h3 className="mb-0 fw-bold">
                {loading ? "…" : `${Remaining} DH`}
              </h3>
            </div>
            <div className="bg-warning text-white rounded-circle d-flex justify-content-center align-items-center"
              style={{ width: "50px", height: "50px" }}>
              <i className="ik ik-clock"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Percentage Used */}
      <div className="col-md-4">
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h6 className="text-muted mb-1">Taux d'utilisation</h6>
              <h3 className="mb-0 fw-bold">
                {loading ? "…" : `${percentUsed}%`}
              </h3>
            </div>
            <div className="bg-info text-white rounded-circle d-flex justify-content-center align-items-center"
              style={{ width: "50px", height: "50px" }}>
              <i className="ik ik-pie-chart"></i>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
