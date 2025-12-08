//AdvanceExpensesInfo.jsx
import { Link } from "react-router-dom";
import { Route_Techniciendashboard } from "../../../router";

export function AdvanceExpensesInfo({ advanceExpensesInfo }) {

  if (!advanceExpensesInfo) return null;

  const tech = advanceExpensesInfo?.technician;
  const techName = tech?.name || "";
  const path_TECHDash = Route_Techniciendashboard.replace(":technicianId", tech?.id || "");

  return (
    <div className="card shadow-sm border-0 mb-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center flex-wrap">

          <div>
            <h5 className="mb-1 text-primary">
              <i className="ik ik-briefcase"></i> {techName}
            </h5>

            <p className="mb-0 text-muted">
              Technicien :
              <span className="fw-semibold text-dark">
                {tech ? (
                  <Link to={path_TECHDash} className="text-primary fw-semibold">
                    {techName}
                  </Link>
                ) : "—"}
              </span>
            </p>

            <p className="mb-0 text-muted">
              Avance : <span>{advanceExpensesInfo?.amount_given || 0} DH</span>
            </p>
          </div>

          <div className="text-end">
            <p className="mb-1">
              <i className="ik ik-calendar"></i>{" "}
              <strong>Date :</strong> {advanceExpensesInfo?.date || ""}
            </p>

            <p className="mb-0">
              <strong>Status :</strong>{" "}
              <span
                className={`badge ${
                  advanceExpensesInfo?.status === "open"
                    ? "bg-success"
                    : "bg-secondary"
                }`}
              >
                {advanceExpensesInfo?.status || ""}
              </span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
