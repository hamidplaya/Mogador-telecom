//VehicleList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import { useVehicles } from "../../context/VehicleContext";
import VehiclesAddModal from "./VehiclesAddModal";
import VehiclesWidgets from "./VehiclesWidgets";
import { Route_Vehicledashboard } from "../../router";
import { Link } from "react-router-dom";

export default function VehicleList(){

    const { vehicles, deleteVehicle, fetchVehicles, loading } = useVehicles();

      const [search, setSearch] = useState("");
      const [perPage, setPerPage] = useState(5);
      const [currentPage, setCurrentPage] = useState(1);
      const [showVehicleModal, setShowVehicleModal] = useState(false);
      const [editingVehicle, setEditingVehicle] = useState(null);
      const [isEditing, setIsEditing] = useState(false);

      const pathVehicle = Route_Vehicledashboard ;

      /** 🔍 Recherche optimisée (debounce) */
      const debouncedSearch = useMemo(
        () =>
          debounce((term) => {
            fetchVehicles({ search: term });
          }, 500),
        [fetchVehicles]
      );

      useEffect(() => {
        if (search.length === 0 || search.length > 2) {
          debouncedSearch(search);
        }
        return () => debouncedSearch.cancel();
      }, [search, debouncedSearch]);

      /** 🧩 Pagination calculée */
      const totalPages = useMemo(() => Math.ceil(vehicles.length / perPage), [vehicles.length, perPage]);
      const paginatedVehicles = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return vehicles.slice(start, start + perPage);
      }, [vehicles, currentPage, perPage]);

      /** 🧹 Modal */
      const closeModal = useCallback(() => {
        setEditingVehicle(null);
        setIsEditing(false);
        setShowVehicleModal(false);
      }, []);

      /** ✏️ Éditer */
      const handleEditClick = useCallback((tech) => {
        setEditingVehicle(tech);
        setIsEditing(true);
        setShowVehicleModal(true);
      }, []);

      /** 🗑️ Supprimer */
      const handleTrashClick = useCallback(
        async (id) => {
          const result = await Swal.fire({
            title: "Supprimer cette Vehicle ?",
            text: "Cette action est irréversible.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Oui, supprimer",
            cancelButtonText: "Annuler",
          });

          if (result.isConfirmed) {
            const res = await deleteVehicle(id);
            if (res.error) {
              Swal.fire("❌ Erreur", res.message, "error");
            } else {
              Swal.fire("✅ Supprimé", res.message, "success");
              fetchVehicles();
            }
          }
        },
        [deleteVehicle, fetchVehicles]
      );
    /** 📤 Export PDF */
  const handleDownloadPdf = useCallback(() => {
    const columns = ["#", "Nom", "Immatriculation", "Description"];
    const rows = vehicles.map((t) => [
        t.id || "—",
        t.name || "—",
        t.license_plate || "—",
        t.description || "—",
    ]);
    exportTablePdf("Liste des Vehicles", columns, rows);
  }, [vehicles]);
  /** -------------------- 🧮 Calculs -------------------- */
    const stats = useMemo(() => {
        if (!vehicles?.length) {
            return {
            totalVehicles: 0,
            totalTasks: 0,
            totalTechnicians: 0,
            totalProjects: 0,
            topByTasks: [],
            };
        }

        let totalTasks = 0;
        let totalTechnicians = 0;
        let totalProjects = 0;

        const byTasks = {};

        for (const v of vehicles) {
            totalTasks += v.tasks_count || 0;
            totalTechnicians += v.unique_technicians || 0;
            totalProjects += v.unique_projects || 0;

            byTasks[v.name] = (byTasks[v.name] || 0) + (v.tasks_count || 0);
        }

        const topByTasks = Object.entries(byTasks)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name, total]) => ({ name, total }));

        return {
            totalVehicles: vehicles.length,
            totalTasks,
            totalTechnicians,
            totalProjects,
            topByTasks,
        };
    }, [vehicles]);

    {/* render */}
  return (
    <>
       {/* 🔹 afficher les widgets seulement si des vehicles existent*/}
                                       {vehicles.length > 0 && <VehiclesWidgets stats={stats} loading={loading}  />}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">👷 Liste des Vehicles</h4>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher un Vehicle..."
                style={{ minWidth: "240px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>
            <button onClick={() => setShowVehicleModal(true)} className="btn btn-primary">
              <i className="ik ik-user-plus me-1"></i> Ajouter
            </button>
            {vehicles.length > 0 && (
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
                  <th>Immatriculation</th>
                  <th>Description</th>
                  <th>🧮 Tâches</th>
                  <th>👷 Techniciens</th>
                  <th>🏗️ Projets</th>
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
                ) : paginatedVehicles.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucun Vehicle trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedVehicles.map((t) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      {/*<td>{t.name || "—"}</td>*/}
                      <td>
                        <Link
                            to={pathVehicle.replace(":vehicleId", t.id)}
                            className="btn btn-link text-primary p-0"
                        >
                            {t.name}
                        </Link>
                      </td>
                      <td>{t.license_plate || "—"}</td>
                      <td>{t.description || "—"}</td>
                      <td>{t.tasks_count || 0}</td>
                      <td>{t.unique_technicians || 0}</td>
                      <td>{t.unique_projects || 0}</td>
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
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {/* 🔹 Afficher le total uniquement si des factures existent
                {paginatedVehicles.length > 0 && (
                <tfoot className="table-light fw-bold">
                    <tr>
                        <td colSpan="4" className="text-end">
                            Total :
                        </td>
                        <td className="text-dark ">{stats.totalUsage.toFixed(2)} DH</td>
                        <td className="text-success ">{stats.totalQuantity.toFixed(2)} DH</td>
                        <td className="text-danger ">{stats.totalRevenue.toFixed(2)} DH</td>
                        <td colSpan="2"></td>
                    </tr>
                </tfoot>
                )}*/}
            </table>
          </div>

          {/* Pagination */}
          {vehicles.length > perPage && (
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
        <VehiclesAddModal
            show={showVehicleModal}
            onClose={closeModal}
            vehicle={editingVehicle}
            isEditing={isEditing}
            onAdded={(message) => {
            fetchVehicles();
            Swal.fire("✅ Succès", message, "success");
            closeModal();
            }}
        />
    </>
  );
}
