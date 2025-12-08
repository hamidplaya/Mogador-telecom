//TasksWidget.jsx
import React, { useState } from "react";

export default function TasksWidget({ stats, loading }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 2; // ✅ عرض 2 تقنيين في كل صفحة

  if (loading) {
    return (
      <div className="alert alert-info text-center">
        <i className="ik ik-refresh-ccw spin"></i> Chargement des statistiques...
      </div>
    );
  }

  if (!stats) return null;

  const { totalCost, totalTasks, totalsByTechnician, totalHours, hoursByTechnician } = stats;

  // ترتيب التقنيين تنازلياً حسب التكلفة
  const sortedTechs = Object.entries(totalsByTechnician).sort((a, b) => b[1] - a[1]);

  // ✅ حساب pagination
  const totalPages = Math.ceil(sortedTechs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTechs = sortedTechs.slice(startIndex, startIndex + itemsPerPage);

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
      title: "Total Heures Travaillées",
      value: `${totalHours.toLocaleString()} h`,
      icon: "ik ik-clock",
      color: "#6a1b9a",
    },
    {
      title: "Coût Total",
      value: `${totalCost.toLocaleString()} DH`,
      icon: "ik ik-dollar-sign",
      color: "#1565c0",
    },
  ];

  return (
    <div className="row g-4 mb-4">
      {/* Cartes principales */}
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

      {/* 🔹 Top Techniciens avec Pagination */}
      <div className="col-lg-6 col-md-12">
        <div className="card shadow-sm border-0 rounded-4 h-100">
          <div className="card-body">
            <h6 className="fw-bold text-secondary mb-3">
              <i className="ik ik-users me-1"></i> Top Techniciens
            </h6>

            {paginatedTechs.length ? (
              <>
                <ul className="list-group list-group-flush mb-3">
                  {paginatedTechs.map(([name, total], i) => (
                    <li
                      key={i}
                      className="list-group-item d-flex justify-content-between align-items-center border-0 border-bottom"
                    >
                      <div>
                        <strong>{name}</strong>
                        <div className="small text-muted">
                          {hoursByTechnician[name]?.toLocaleString() || 0} h
                        </div>
                      </div>
                      <span
                        className="badge bg-gradient rounded-pill px-3 py-2"
                        style={{ background: "#1976d2" }}
                      >
                        {total.toLocaleString()} DH
                      </span>
                    </li>
                  ))}
                </ul>

                {/* ✅ Pagination Controls */}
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
              <p className="text-muted mb-0">Aucun technicien trouvé</p>
            )}
          </div>
        </div>
      </div>

      {/* 🌈 Animations et effets */}
      <style jsx="true">{`
        .hover-scale:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
        }
        .list-group-item:hover {
          background-color: #f8f9fa;
        }
        .btn-outline-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
