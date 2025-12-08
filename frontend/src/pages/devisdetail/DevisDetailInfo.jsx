import { Link } from "react-router-dom";
import { Route_Devis } from "../../router";

//DevisDetailInfo.jsx
export function DevisDetailInfo({ devisInfo }) {
    const path_Devis = Route_Devis;

    /** ---------- render ---------- */
  return (
    <>
      {devisInfo && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <h5 className="mb-1 text-primary">
                  <i className="ik ik-briefcase"></i> {devisInfo.number}
                </h5>
                <p className="mb-0 text-muted">
                  Client :{" "}
                  <span className="fw-semibold text-dark">
                    {devisInfo?.project?.client ? (
                        <Link to={`${path_Devis}?client_id=${devisInfo.project.client.id}`} className="text-primary fw-semibold">
                        {devisInfo.project.client.name}
                        </Link>
                    ) : "—"}
                  </span>

                </p>
                <p className="mb-0 text-muted">
                  Projet : <span>{devisInfo?.project?.name || "—"}</span>
                </p>
              </div>
              <div className="text-end">
                <p className="mb-1">
                  <i className="ik ik-calendar"></i>{" "}
                  <strong>Numéro devis :</strong> {devisInfo.number}
                </p>

                <p className="mb-0">
                  <strong>Status :</strong>{" "}
                  <span
                    className={`badge ${
                      devisInfo.status === "Approved"
                        ? "bg-success"
                        : devisInfo.status === "Sent"
                        ? "bg-warning"
                        : "bg-secondary"
                    }`}
                  >
                    {devisInfo.status}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
