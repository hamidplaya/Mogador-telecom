//ExpensesWidget.jsx
import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ExpensesWidget({ stats, loading }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 2; // ✅ عرض فئتين فقط في كل صفحة

  if (loading) {
    return (
      <div className="alert alert-info text-center">
        <i className="ik ik-refresh-ccw spin"></i> Chargement des statistiques...
      </div>
    );
  }

  if (!stats) return null;

  const { total, count, byType } = stats;

  const COLORS = ["#1976d2", "#2e7d32", "#6a1b9a", "#ef6c00", "#c2185b", "#0097a7"];

  const sortedTypes = Object.entries(byType).sort((a, b) => b[1] - a[1]);
  const pieData = sortedTypes.map(([type, value]) => ({ name: type, value }));

  // ✅ Pagination logic
  const totalPages = Math.ceil(sortedTypes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTypes = sortedTypes.slice(startIndex, startIndex + itemsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };
  const prevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const cardStyle = {
    border: "none",
    borderRadius: "1rem",
    color: "white",
    transition: "all 0.3s ease",
  };

  const cards = [
    {
      title: "Total Dépenses",
      value: `${total.toLocaleString()} DH`,
      icon: "ik ik-dollar-sign",
      color: "#1565c0",
    },
    {
      title: "Nombre de Dépenses",
      value: count,
      icon: "ik ik-layers",
      color: "#00897b",
    },
  ];

  return (
    <div className="row g-4 mb-4">
      {/* Stat Cards */}
      {cards.map((card, index) => (
        <div className="col-lg-3 col-md-6" key={index}>
          <div
            className="card shadow-sm text-center text-white hover-scale"
            style={{ ...cardStyle, background: card.color }}
          >
            <div className="card-body py-4">
              <i className={`${card.icon} display-6 mb-3`}></i>
              <h6 className="fw-semibold mb-1">{card.title}</h6>
              <h4 className="fw-bold">{card.value}</h4>
            </div>
          </div>
        </div>
      ))}

      {/* Top Dépenses par Type (avec pagination) */}
      <div className="col-lg-6 col-md-12">
        <div className="card shadow-sm border-0 rounded-4 h-100">
          <div className="card-body">
            <h6 className="fw-bold text-secondary mb-3">
              <i className="ik ik-pie-chart me-1"></i> Top Catégories de Dépenses
            </h6>
            {paginatedTypes.length ? (
              <>
                <ul className="list-group list-group-flush mb-3">
                  {paginatedTypes.map(([type, value], i) => (
                    <li
                      key={i}
                      className="list-group-item d-flex justify-content-between align-items-center border-0 border-bottom"
                    >
                      <div>
                        <strong>{type}</strong>
                        <div className="small text-muted">Catégorie #{startIndex + i + 1}</div>
                      </div>
                      <span
                        className="badge bg-gradient rounded-pill px-3 py-2"
                        style={{
                          background: COLORS[(startIndex + i) % COLORS.length],
                        }}
                      >
                        {value.toLocaleString()} DH
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="d-flex justify-content-center align-items-center gap-3">
                    <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={prevPage}
                        disabled={currentPage === 1}
                    >
                        <i className="ik ik-arrow-left"></i>
                    </button>
                    <span className="fw-semibold">
                        Page {currentPage} / {totalPages}
                    </span>
                    <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={nextPage}
                        disabled={currentPage === totalPages}
                    >
                        <i className="ik ik-arrow-right"></i>
                    </button>
                    </div>
                )}
              </>
            ) : (
              <p className="text-muted mb-0">Aucune donnée de dépense trouvée</p>
            )}
          </div>
        </div>
      </div>

      {/* Pie Chart
      {pieData.length > 0 && (
        <div className="col-12">
          <div className="card shadow-sm border-0 rounded-4">
            <div className="card-body">
              <h6 className="fw-bold text-secondary text-center mb-3">
                📊 Répartition des Dépenses
              </h6>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v.toLocaleString()} DH`} />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}*/}

      <style jsx="true">{`
        .hover-scale:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
        }
        .list-group-item:hover {
          background-color: #f8f9fa;
        }
      `}</style>
    </div>
  );
}
