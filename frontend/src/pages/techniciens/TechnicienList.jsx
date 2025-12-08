//TechnicienList.jsx

import { useState, useEffect, useMemo, useCallback } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import { useTechniciens } from "../../context/TechnicienContext.";
import { Route_Techniciendashboard } from "../../router";
import TechniciansAddModal from "./TechniciansAddModal";
import TechniciansWidgets from "./TechniciansWidgets";

export default function TechnicienList() {
  const { techniciens, deleteTechnicien, fetchTechniciens, loading } = useTechniciens();
  const path_Techniciendashboard = Route_Techniciendashboard;

  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showTechnicianModal, setShowTechnicianModal] = useState(false);
  const [editingTechnician, setEditingTechnician] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  /** 🔍 Recherche optimisée (debounce) */
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        fetchTechniciens({ search: term });
      }, 500),
    [fetchTechniciens]
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  /** 🧩 Pagination calculée */
  const totalPages = useMemo(() => Math.ceil(techniciens.length / perPage), [techniciens.length, perPage]);
  const paginatedTechnicians = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return techniciens.slice(start, start + perPage);
  }, [techniciens, currentPage, perPage]);

  /** 🧹 Modal */
  const closeModal = useCallback(() => {
    setEditingTechnician(null);
    setIsEditing(false);
    setShowTechnicianModal(false);
  }, []);

  /** ✏️ Éditer */
  const handleEditClick = useCallback((tech) => {
    setEditingTechnician(tech);
    setIsEditing(true);
    setShowTechnicianModal(true);
  }, []);

  /** -------------------- 🧮 Calculs -------------------- */
  const stats = useMemo(() => {
    if (!techniciens?.length) {
      return {
        totalHours: 0,
        totalCost: 0,
        totalTasks: 0,
        topByTasks: [],
        topByCost: [],
      };
    }

    let totalHours = 0;
    let totalCost = 0;
    let totalTasks = 0;

    const byTasks = {};
    const byCost = {};

    for (const t of techniciens) {
      const hours = parseFloat(t.total_hours || 0);
      const cost = parseFloat(t.total_cost || 0);
      const tasks = parseInt(t.tasks_count || 0);

      totalHours += hours;
      totalCost += cost;
      totalTasks += tasks;

      const name = t.name || "—";
      byTasks[name] = (byTasks[name] || 0) + tasks;
      byCost[name] = (byCost[name] || 0) + cost;
    }

    const top = (obj) =>
      Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, total]) => ({ name, total }));

    return {
      totalHours,
      totalCost,
      totalTasks,
      topByTasks: top(byTasks),
      topByCost: top(byCost),
    };
  }, [techniciens]);

  /** 🗑️ Supprimer */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer ce technicien ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteTechnicien(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchTechniciens();
        }
      }
    },
    [deleteTechnicien, fetchTechniciens]
  );

  /** 📤 Export PDF */
  const handleDownloadPdf = useCallback(() => {
    const columns = ["#", "Nom", "Type", "Tel", "Email", "Adresse", "Tâches", "Heures", "Coût total", "Créateur"];
    const rows = techniciens.map((t) => [
      t.id,
      t.name,
      t.type_level || "—",
      t.phone || "—",
      t.email || "—",
      t.address || "—",
      t.tasks_count || 0,
      t.total_hours || 0,
      t.total_cost ? `${t.total_cost} DH` : "—",
      t.creator?.name || "—",
    ]);
    exportTablePdf("Liste des techniciens", columns, rows);
  }, [techniciens]);

  {/* render */}
  return (
    <>
       {/* 🔹 afficher les widgets seulement si des techniciens existent*/}
                                       {techniciens.length > 0 && <TechniciansWidgets stats={stats} loading={loading}  />}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">👷 Liste des techniciens</h4>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher un technicien..."
                style={{ minWidth: "240px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>
            <button onClick={() => setShowTechnicianModal(true)} className="btn btn-primary">
              <i className="ik ik-user-plus me-1"></i> Ajouter
            </button>
            {techniciens.length > 0 && (
              <button onClick={handleDownloadPdf} className="btn btn-outline-secondary">
                <i className="ik ik-printer me-1"></i> Exporter PDF
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Tâches</th>
                  <th>Heures</th>
                  <th>Coût total</th>
                  <th>Tél</th>
                  <th>Email</th>
                  <th>Créateur</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="10" className="text-center py-4">
                      <div className="spinner-border text-primary"></div>
                    </td>
                  </tr>
                ) : paginatedTechnicians.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucun technicien trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedTechnicians.map((t) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      <td>
                        <Link
                          to={path_Techniciendashboard.replace(":technicienId", t.id)}
                          className="text-primary fw-bold"
                        >
                          {t.name}
                        </Link>
                      </td>
                      <td>{t.type_level || "—"}</td>
                      <td>{t.tasks_count || 0}</td>
                      <td>{t.total_hours || 0}</td>
                      <td>{t.total_cost ? `${t.total_cost} DH` : "—"}</td>
                      <td>{t.phone || "—"}</td>
                      <td>{t.email || "—"}</td>
                      <td>{t.creator?.name || "—"}</td>
                      <td>
                        <div className="btn-group">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="Modifier"
                            onClick={() => handleEditClick(t)}
                          >
                            <i className="ik ik-edit"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Supprimer"
                            onClick={() => handleTrashClick(t.id)}
                          >
                            <i className="ik ik-trash-2"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-success"
                            title="Ajouer Tache"
                            //onClick={() => handleTrashClick(t.id)}
                          >
                            <i className="bi bi-list-task"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {techniciens.length > perPage && (
            <div className="d-flex justify-content-between align-items-center p-3 border-top">
              <div>
                <label>Afficher</label>
                <select
                  className="form-select form-select-sm w-auto d-inline ms-2"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  {[5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="pagination mb-0">
                {[...Array(totalPages)].map((_, i) => (
                  <li key={i} className={`page-item ${currentPage === i + 1 ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Modal d'ajout / modification */}
      {showTechnicianModal &&
        <TechniciansAddModal
            show={showTechnicianModal}
            onClose={closeModal}
            technician={editingTechnician}
            isEditing={isEditing}
            onAdded={(message) => {
            fetchTechniciens();
            Swal.fire("✅ Succès", message, "success");
            closeModal();
            }}
        />
      }
    </>
  );
}
