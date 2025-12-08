//TransactionsWidgets.jsx
// TransactionsWidgets.jsx
import React from "react";

export default function TransactionsWidgets({ totals, loading, count = 0 }) {
  const formatAmount = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const cards = [
    {
      title: "Total Montant",
      value: `${formatAmount(totals.Amount)} DH`,
      icon: "ik ik-credit-card",
      subtitle: "Somme de toutes les transactions",
      bg: "bg-primary",
    },
    {
      title: "Nombre de transactions",
      value: count,
      icon: "ik ik-layers",
      subtitle: "Enregistrements trouvés",
      bg: "bg-success",
    },
    {
      title: "Montant moyen",
      value:
        count > 0 ? `${formatAmount(totals.Amount / count)} DH` : "0.00 DH",
      icon: "ik ik-activity",
      subtitle: "Moyenne par transaction",
      bg: "bg-info",
    },
  ];

  return (
    <div className="row mb-3">
      {cards.map((card, idx) => (
        <div key={idx} className="col-md-4 mb-3">
          <div className="card shadow-sm h-100 border-0">
            <div className={`card-body d-flex align-items-center`}>
              <div
                className={`rounded-circle ${card.bg} d-flex align-items-center justify-content-center me-3`}
                style={{ width: "48px", height: "48px" }}
              >
                <i className={`${card.icon} text-white`}></i>
              </div>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="mb-1 text-muted text-uppercase">
                    {card.title}
                  </h6>
                  {loading && idx === 0 && (
                    <div className="spinner-border spinner-border-sm text-secondary"></div>
                  )}
                </div>
                <h4 className="mb-0 fw-bold">{card.value}</h4>
                <small className="text-muted">{card.subtitle}</small>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
