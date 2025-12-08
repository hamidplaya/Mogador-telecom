//PurchaseOrdersWidgets.jsx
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

                    {/* 🔹 Détails pour Clients */}
                    {item.totalTTC != null && (
                      <div className="small text-muted">
                        <strong className="text-primary">Total ttc:</strong> {item.totalTTC.toLocaleString()} MAD<br />
                        <strong className="text-success">Total ht:</strong> {item.totalHT.toLocaleString()} MAD<br />
                        <strong className="text-danger">Tva:</strong> {item.totalTVA.toLocaleString()} MAD
                      </div>
                    )}

                    {/* 🔹 Affichage spécial pour les méthodes */}
                    {showMethodCount && (
                      <div className="small text-muted">
                        {item.count} Bons de commande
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

export default function PurchaseOrdersWidgets({ totals, loading }) {
  const [clientPage, setClientPage] = useState(1);
  const [statusPage, setStatusPage] = useState(1);
  const [devisPage, setDevisPage] = useState(1);

  if (loading) {
    return (
      <div className="alert alert-info text-center">
        <i className="ik ik-refresh-ccw spin"></i> Chargement des statistiques...
      </div>
    );
  }
  if (!totals) return null;

  const {
    totalHT,
    totalTTC,
    totalTVA,
    totalsByClient,
    totalsByStatus,
    totalsByProjet,
  } = totals;

  const COLORS = ["#1e88e5", "#43a047", "#fbc02d", "#e53935", "#8e24aa", "#0097a7"];

  const cards = [
    { title: "Montant Total HT", value: `${totalHT.toLocaleString()} MAD`, icon: "ik ik-dollar-sign", color: "#1976d2" },
    { title: "Montant Total TTC", value: `${totalTTC.toLocaleString()} MAD`, icon: "ik ik-list", color: "#2e7d32" },
    { title: "Montant Total TVA", value: `${totalTVA.toFixed(2)} MAD`, icon: "ik ik-bar-chart", color: "#ef6c00" },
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

      {/* 🧩 Top Clients */}
      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-users me-1"></i> Top Clients</>}
          items={totalsByClient}
          page={clientPage}
          setPage={setClientPage}
          colors={COLORS}
        />
      </div>

      {/* 🧩 Top Status */}
      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-activity me-1"></i> Top Status</>}
          items={totalsByStatus}
          page={statusPage}
          setPage={setStatusPage}
          colors={COLORS}
          showMethodCount={true}
        />
      </div>

      {/* 🧩 Top Project */}
      <div className="col-lg-4 col-md-12">
        <TopListCard
          title={<><i className="ik ik-file-text me-1"></i> Top Projects</>}
          items={totalsByProjet}
          page={devisPage}
          setPage={setDevisPage}
          colors={COLORS}
          showMethodCount={true}
        />
      </div>
    </div>
  );
}

