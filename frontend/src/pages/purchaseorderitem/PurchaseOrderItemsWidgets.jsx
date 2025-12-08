//PurchaseOrderItemsWidgets.jsx
import React, { useMemo, useState } from "react";

// Pagination composant réutilisable
const Pagination = ({ page, totalPages, onPrev, onNext }) => (
  <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
    <button
      className="btn btn-sm btn-outline-secondary rounded-pill px-3"
      onClick={onPrev}
      disabled={page === 1}
    >
      ←
    </button>
    <span className="fw-bold">{page} / {totalPages}</span>
    <button
      className="btn btn-sm btn-outline-secondary rounded-pill px-3"
      onClick={onNext}
      disabled={page === totalPages}
    >
      →
    </button>
  </div>
);

// Carte de liste (top items)
const TopListCard = ({ title, items, page, setPage, colors }) => {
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
                      {item.name || item.type || "—"}
                    </strong>
                  </div>
                  <span
                    className="badge rounded-pill px-3 py-2 text-white shadow-sm"
                    style={{ background: colors[(startIndex + i) % colors.length] }}
                  >
                    {item.total.toLocaleString()} MAD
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

// --- 🎨 Composant principal ---
export default function PurchaseOrderItemsWidgets({ purchaseOrderItems = [] }) {
  const [servicePage, setServicePage] = useState(1);
  const [equipmentPage, setEquipmentPage] = useState(1);

  // 🧮 Calcul des statistiques
  const stats = useMemo(() => {
    if (!purchaseOrderItems.length) return {
      totalHT: 0,
      totalTTC: 0,
      avg: 0,
      totalCount: 0,
      byService: [],
      byEquipment: [],
    };

    let totalHT = 0;
    const byService = {}, byEquipment = {};

    for (const d of purchaseOrderItems) {
      const amount = parseFloat(d.total) || 0;
      totalHT += amount;

      if (d.item_type === "Service") {
        const name = d.item?.name || "—";
        byService[name] = (byService[name] || 0) + amount;
      } else if (d.item_type === "Equipment") {
        const name = d.item?.name || "—";
        byEquipment[name] = (byEquipment[name] || 0) + amount;
      }
    }

    const top = (obj) =>
      Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, total]) => ({ name, total }));

    return {
      totalHT,
      totalTTC: totalHT * 1.2, // TVA estimée 20%
      avg: totalHT / purchaseOrderItems.length,
      totalCount: purchaseOrderItems.length,
      byService: top(byService),
      byEquipment: top(byEquipment),
    };
  }, [purchaseOrderItems]);

  const COLORS = ["#1e88e5", "#43a047", "#fbc02d", "#e53935", "#8e24aa", "#0097a7"];

  const cards = [
    { title: "Montant Total HT", value: `${stats.totalHT.toLocaleString()} MAD`, icon: "ik ik-dollar-sign", color: "#1976d2" },
    { title: "Montant Total TTC", value: `${stats.totalTTC.toLocaleString()} MAD`, icon: "ik ik-percent", color: "#f57c00" },
    { title: "Nombre d'Articles", value: stats.totalCount, icon: "ik ik-list", color: "#2e7d32" },
    { title: "Moyenne / Article", value: `${stats.avg.toFixed(2)} MAD`, icon: "ik ik-bar-chart", color: "#8e24aa" },
  ];

  return (
    <div className="row g-3 mb-2">
      {/* Stat Cards */}
      {cards.map((c, i) => (
        <div className="col-lg-3 col-md-6 mb-2" key={i}>
          <div
            className="card border-0 rounded-4 text-center text-white shadow-lg stat-card"
            style={{ background: c.color }}
          >
            <div className="card-body py-3">
              <i className={`${c.icon} display-6 mb-2`}></i>
              <h6 className="fw-semibold mb-1">{c.title}</h6>
              <h4 className="fw-bold">{c.value}</h4>
            </div>
          </div>
        </div>
      ))}

      {/* Top Services
      <div className="col-lg-6 col-md-12">
        <TopListCard
          title={<><i className="ik ik-briefcase me-1"></i> Top Services</>}
          items={stats.byService}
          page={servicePage}
          setPage={setServicePage}
          colors={COLORS}
        />
      </div>*/}

      {/* Top Equipments
      <div className="col-lg-6 col-md-12">
        <TopListCard
          title={<><i className="ik ik-cpu me-1"></i> Top Équipements</>}
          items={stats.byEquipment}
          page={equipmentPage}
          setPage={setEquipmentPage}
          colors={COLORS}
        />
      </div>*/}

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
