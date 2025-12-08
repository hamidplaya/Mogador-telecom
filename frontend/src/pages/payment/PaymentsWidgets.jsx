//PaymentsWidgets.jsx
import React, { useState } from "react";

const Pagination = ({ page, totalPages, onPrev, onNext }) => (
  <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
    <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={onPrev} disabled={page === 1}>
      ←
    </button>
    <span className="fw-bold">{page} / {totalPages}</span>
    <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={onNext} disabled={page === totalPages}>
      →
    </button>
  </div>
);

const TopListCard = ({ title, items, page, setPage, colors, showMethodCount = false }) => {
  const itemsPerPage = 3;
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginated = items.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="card shadow-sm border-0 rounded-4 h-100 hover-card">
      <div className="card-body">
        <h6 className="fw-bold text-secondary mb-3">{title}</h6>
        {paginated.length ? (
          <>
            <ul className="list-group list-group-flush">
              {paginated.map((item, i) => (
                <li
                  key={i}
                  className="list-group-item d-flex justify-content-between align-items-center py-2 border-0 border-bottom small-hover"
                >
                  <div>
                    <strong className="text-dark">
                      {item.name || "—"}
                    </strong>

                    {/* 🔹 Détails pour Clients et Factures */}
                    {item.totalInvoices != null && (
                      <div className="small text-muted">
                        Total: {item.totalInvoices.toLocaleString()} MAD<br />
                        Payé: {item.totalPaid.toLocaleString()} MAD<br />
                        Reste: {item.totalRest.toLocaleString()} MAD
                      </div>
                    )}

                    {/* 🔹 Affichage spécial pour les méthodes */}
                    {showMethodCount && (
                      <div className="small text-muted">
                        {item.count} paiement{item.count > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>

                  <span
                    className="badge rounded-pill px-3 py-2 text-white shadow-sm"
                    style={{ background: colors[(startIndex + i) % colors.length] }}
                  >
                    {parseFloat(item.total || item.totalPaid || 0).toLocaleString()} MAD
                  </span>
                </li>
              ))}
            </ul>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPrev={() => setPage((p) => Math.max(p - 1, 1))}
              onNext={() => setPage((p) => Math.min(p + 1, totalPages))}
            />
          </>
        ) : (
          <p className="text-muted mb-0">Aucune donnée</p>
        )}
      </div>
    </div>
  );
};

export default function PaymentsWidgets({ totals }) {
  const [clientPage, setClientPage] = useState(1);
  const [invoicePage, setInvoicePage] = useState(1);
  const [methodPage, setMethodPage] = useState(1);

  if (!totals) return null;

  const { totalAmount, totalCount, averageAmount, totalsByClient, totalsByInvoice, totalsByMethod } = totals;
  const COLORS = ["#1e88e5", "#43a047", "#fbc02d", "#e53935", "#8e24aa", "#0097a7"];

  const cards = [
    { title: "Montant Total", value: `${totalAmount.toLocaleString()} MAD`, icon: "ik ik-dollar-sign", color: "#1976d2" },
    { title: "Nombre de Paiements", value: totalCount, icon: "ik ik-list", color: "#2e7d32" },
    { title: "Montant Moyen", value: `${averageAmount.toFixed(2)} MAD`, icon: "ik ik-bar-chart", color: "#ef6c00" },
  ];

  return (
    <div className="row g-3 mb-2">
      {/* Stat Cards */}
      {cards.map((c, i) => (
        <div className="col-lg-4 col-md-6 mb-2" key={i}>
          <div
            className="card border-0 rounded-4 text-center text-white shadow-lg stat-card"
            style={{ background: c.color }}
          >
            <div className="card-body py-2">
              <i className={`${c.icon} display-6 mb-2`}></i>
              <h6 className="fw-semibold mb-1">{c.title}</h6>
              <h4 className="fw-bold">{c.value}</h4>
            </div>
          </div>
        </div>
      ))}

      {/* Lists */}
      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-users me-1"></i> Top Clients</>}
          items={totalsByClient}
          page={clientPage}
          setPage={setClientPage}
          colors={COLORS}
        />
      </div>

      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-file-text me-1"></i> Top Factures</>}
          items={totalsByInvoice}
          page={invoicePage}
          setPage={setInvoicePage}
          colors={COLORS}
        />
      </div>

      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-credit-card me-1"></i> Top Méthodes</>}
          items={totalsByMethod}
          page={methodPage}
          setPage={setMethodPage}
          colors={COLORS}
          showMethodCount={true} // ✅ Affiche nombre de paiements
        />
      </div>

      {/* Custom Styles */}
      <style jsx="true">{`
        .hover-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hover-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
        }
        .small-hover:hover {
          background-color: #f9fafb !important;
        }
        .stat-card {
          transition: all 0.3s ease;
        }
        .stat-card:hover {
          transform: translateY(-4px) scale(1.03);
          box-shadow: 0 10px 25px rgba(0,0,0,0.25);
        }
      `}</style>
    </div>
  );
}
