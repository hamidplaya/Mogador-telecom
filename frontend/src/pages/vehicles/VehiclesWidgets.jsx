//VehiclesWidgets.jsx
import React from "react";

export default function VehiclesWidgets({ stats, loading }) {
  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="row mb-4">
      <div className="col-md-4">
        <div className="card shadow-sm border-0 bg-light">
          <div className="card-body text-center">
            <h6 className="text-muted mb-1">🚗 Total Véhicules</h6>
            <h3 className="fw-bold">{stats.totalVehicles}</h3>
          </div>
        </div>
      </div>

      <div className="col-md-4">
        <div className="card shadow-sm border-0 bg-light">
          <div className="card-body text-center">
            <h6 className="text-muted mb-1">🧮 Total Tâches</h6>
            <h3 className="fw-bold text-primary">{stats.totalTasks}</h3>
          </div>
        </div>
      </div>

      <div className="col-md-4">
        <div className="card shadow-sm border-0 bg-light">
          <div className="card-body text-center">
            <h6 className="text-muted mb-1">👷 Techniciens Uniques</h6>
            <h3 className="fw-bold text-success">{stats.totalTechnicians}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
