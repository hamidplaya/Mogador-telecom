//EquipementsWidgets.jsx
import React, { useState } from "react";

export default function EquipementsWidgets({ stats, loading }) {
    const [currentPageTasks, setCurrentPageTasks] = useState(1);
    const [currentPageCost, setCurrentPageCost] = useState(1);
    const perPage = 2; // 🔹 2 éléments par page

    if (loading) {
      return (
        <div className="text-center my-4">
          <div className="spinner-border text-primary"></div>
        </div>
      );
    }

    if (!stats) return null;

    const { totalEquipements, totalRevenue, totalQuantity, topByUsage, topByRevenue } = stats;

    const paginate = (items, currentPage) => {
      const start = (currentPage - 1) * perPage;
      return items.slice(start, start + perPage);
    };

    /*const paginatedTasks = paginate(topByTasks, currentPageTasks);
    const paginatedCost = paginate(topByCost, currentPageCost);

    const totalPagesTasks = Math.ceil(topByTasks.length / perPage);
    const totalPagesCost = Math.ceil(topByCost.length / perPage);*/

    return (
      <div className="row g-3 mb-4">
        {/* ---------- Totals ---------- */}

        <div className="col-md-4">
          <div className="card text-center border-0 shadow-sm">
            <div className="card-body">
              <h5 className="text-muted">Total Equipements</h5>
              <h3 className="fw-bold text-primary">{totalEquipements.toFixed(1)}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card text-center border-0 shadow-sm">
            <div className="card-body">
              <h5 className="text-muted"> Total Quantité Vendue</h5>
              <h3 className="fw-bold text-success">{totalQuantity.toFixed(2)} DH</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card text-center border-0 shadow-sm">
            <div className="card-body">
              <h5 className="text-muted">💰 Total Revenus</h5>
              <h3 className="fw-bold text-info">{totalRevenue}</h3>
            </div>
          </div>
        </div>

        {/* ---------- Top Techniciens par Tâches ----------
        <div className="col-md-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-primary fw-bold text-white">🏆 Top Techniciens par Tâches</div>
            <ul className="list-group list-group-flush">
              {paginatedTasks.length > 0 ? (
                paginatedTasks.map((item, i) => (
                  <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{item.name}</span>
                    <span className="badge bg-primary rounded-pill">{item.total}</span>
                  </li>
                ))
              ) : (
                <li className="list-group-item text-muted text-center">Aucune donnée</li>
              )}
            </ul>*/}

            {/* Pagination
            {totalPagesTasks > 1 && (
              <div className="card-footer bg-white text-center">
                <div className="btn-group">
                  {[...Array(totalPagesTasks)].map((_, i) => (
                    <button
                      key={i}
                      className={`btn btn-sm ${
                        currentPageTasks === i + 1 ? "btn-primary" : "btn-outline-primary"
                      }`}
                      onClick={() => setCurrentPageTasks(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>*/}

        {/* ---------- Top Techniciens par Coût ----------
        <div className="col-md-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-success fw-bold text-white">💸 Top Techniciens par Coût</div>
            <ul className="list-group list-group-flush">
              {paginatedCost.length > 0 ? (
                paginatedCost.map((item, i) => (
                  <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{item.name}</span>
                    <span className="badge bg-success rounded-pill">
                      {item.total.toFixed(2)} DH
                    </span>
                  </li>
                ))
              ) : (
                <li className="list-group-item text-muted text-center">Aucune donnée</li>
              )}
            </ul>*/}

            {/* Pagination
            {totalPagesCost > 1 && (
              <div className="card-footer bg-white text-center">
                <div className="btn-group">
                  {[...Array(totalPagesCost)].map((_, i) => (
                    <button
                      key={i}
                      className={`btn btn-sm ${
                        currentPageCost === i + 1 ? "btn-success" : "btn-outline-success"
                      }`}
                      onClick={() => setCurrentPageCost(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>*/}

      </div>
    );
  }
