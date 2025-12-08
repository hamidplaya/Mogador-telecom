//WidgetInvoice.jsx
import { useMemo } from "react";
import { Link } from "react-router-dom";

export default function WidgetInvoice({ Stats }) {
  if (!Stats) return null;

  const {
    number,
    date,
    total_amount,
    total_paid,
    remaining,
    payment_state,
    devis_count,
    client,
    projects,
    payments,
    last_invoices = [],
  } = Stats;

  // ===== 1️⃣ نسبة التحصيل =====
  const collectionRate = useMemo(() => {
    if (!total_amount || total_amount === 0) return 0;
    return Math.min(100, Math.round((total_paid / total_amount) * 100));
  }, [total_paid, total_amount]);

  // ===== 2️⃣ لون حالة الدفع =====
  const paymentStatusLabel = {
    paid: "Payée",
    partial: "Partiellement Payée",
    unpaid: "Non Payée",
  };
  const paymentStatusColor = {
    paid: "bg-success text-white",
    partial: "bg-warning text-dark",
    unpaid: "bg-danger text-white",
  };

  // ===== 3️⃣ حساب أيام التأخير =====
  const dueDate = new Date(date);
  const today = new Date();
  const diffTime = today - dueDate;
  const diffDays = Math.max(Math.floor(diffTime / (1000 * 60 * 60 * 24)), 0);

  return (
    <div className="row mb-3 g-3">
      {/* ------------------- معلومات أساسية ------------------- */}
      <div className="col-md-3">
        <div className="card shadow-sm border-0 rounded-4 p-3">
          <h5 className="fw-bold text-primary mb-2">Facture #{number}</h5>
          <p className="mb-1"><strong>Date:</strong> {date}</p>
          <p className="mb-1"><strong>Client:</strong> {client || "—"}</p>
          <span className={`badge px-3 py-2 mt-2 ${paymentStatusColor[payment_state]}`}>
            {paymentStatusLabel[payment_state]}
          </span>
        </div>
      </div>

      {/* ------------------- Totaux + Progress Bar ------------------- */}
      <div className="col-md-3">
        <div className="card shadow-sm border-0 rounded-4 p-3">
          <h6 className="fw-bold text-secondary mb-2">Montants</h6>
          <p className="mb-1"><strong>Total TTC:</strong> {total_amount} DH</p>
          <p className="mb-1"><strong>Total Payé:</strong> {total_paid} DH</p>
          <p className="mb-1"><strong>Restant:</strong> {remaining} DH</p>

          <div className="progress mt-2" style={{ height: "10px" }}>
            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{ width: `${collectionRate}%` }}
            ></div>
          </div>
          <small>{collectionRate}% recouvré</small>
        </div>
      </div>

      {/* ------------------- Projects + Devis Count ------------------- */}
      <div className="col-md-3">
        <div className="card shadow-sm border-0 rounded-4 p-3">
          <h6 className="fw-bold text-secondary mb-2">Informations</h6>
          <p className="mb-1"><strong>Nombre de Devis:</strong> {devis_count}</p>
          <p className="mb-1"><strong>Projets:</strong> {projects?.length ? projects.join(" • ") : "—"}</p>
        </div>
      </div>

      {/* ------------------- Retard & Timeline ------------------- */}
      <div className="col-md-3">
        <div className="card shadow-sm border-0 rounded-4 p-3">
          <h6 className="fw-bold text-secondary mb-2">Suivi</h6>
          {payment_state !== "paid" && (
            <p className="mb-1 text-danger"><strong>En retard:</strong> {diffDays} jours</p>
          )}

          <p className="mb-1"><strong>Derniers paiements:</strong></p>
          {payments?.length ? (
            <ul className="list-unstyled small mb-0" style={{ maxHeight: "80px", overflowY: "auto" }}>
              {payments.map((p, i) => (
                <li key={i}>
                  {p.date} - {p.amount} DH - {p.method || "—"}
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-muted small">Aucun paiement</span>
          )}

          <p className="mt-2 mb-1"><strong>Dernières factures du client:</strong></p>
          {last_invoices?.length ? (
            <ul className="list-unstyled small mb-0" style={{ maxHeight: "80px", overflowY: "auto" }}>
              {last_invoices.map((f, i) => (
                <li key={i}>
                  <Link className="text-primary" to={`/invoices/${f.id}`}>#{f.number}</Link> - {f.total_amount} DH
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-muted small">Aucune facture</span>
          )}
        </div>
      </div>
    </div>
  );
}
