//PurchaseOrderItemInfo.jsx
import { Link } from "react-router-dom";
import { Route_Clientdashboard } from "../../router";

export function PurchaseOrderItemInfo({ purchaseOrderInfo }) {
    const path_client = Route_Clientdashboard;
    /** ---------- render ----------*/
  return (
    <>
      {purchaseOrderInfo && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <h5 className="mb-1 text-primary">
                  <i className="ik ik-briefcase"></i> {purchaseOrderInfo.number}
                </h5>
                <p className="mb-0 text-muted">
                  Client :{" "}
                  <span className="fw-semibold text-dark">
                    {purchaseOrderInfo?.project?.client ? (
                        <Link to={path_client.replace(":clientId", purchaseOrderInfo.project.client.id)} className="fw-bold text-green">
                            <i className="ik ik-user me-1"></i>
                            {purchaseOrderInfo.project.client.name}
                          </Link>
                    ) : "—"}
                  </span>

                </p>
                <p className="mb-0 text-muted">
                  Projet : <span>{purchaseOrderInfo?.project?.name || "—"}</span>
                </p>
              </div>
              <div className="text-end">
                <p className="mb-1">
                  <i className="ik ik-calendar"></i>{" "}
                  <strong>Numéro Bon de commande :</strong> {purchaseOrderInfo.number}
                </p>

                <p className="mb-0">
                  <strong>Status :</strong>{" "}
                  <span
                    className={`badge ${
                      purchaseOrderInfo.status === "Approved"
                        ? "bg-success"
                        : purchaseOrderInfo.status === "Sent"
                        ? "bg-warning"
                        : "bg-secondary"
                    }`}
                  >
                    {purchaseOrderInfo.status}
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
