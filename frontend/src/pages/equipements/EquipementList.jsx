//EquipementList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { exportTablePdf } from "../../api/pdfExporter";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import { useEquipements } from "../../context/EquipementContext";
import EquipementsAddModal from "./EquipementsAddModal";
import EquipementsWidgets from "./EquipementsWidgets";

export default function EquipementList(){

    const { equipements, deleteEquipement, fetchEquipements, loading } = useEquipements();

      const [search, setSearch] = useState("");
      const [perPage, setPerPage] = useState(10);
      const [currentPage, setCurrentPage] = useState(1);
      const [showEquipementModal, setShowEquipementModal] = useState(false);
      const [editingEquipement, setEditingEquipement] = useState(null);
      const [isEditing, setIsEditing] = useState(false);

      /** 🔍 Recherche optimisée (debounce) */
      const debouncedSearch = useMemo(
        () =>
          debounce((term) => {
            fetchEquipements({ search: term });
          }, 500),
        [fetchEquipements]
      );

      useEffect(() => {
        if (search.length === 0 || search.length > 2) {
          debouncedSearch(search);
        }
        return () => debouncedSearch.cancel();
      }, [search, debouncedSearch]);

      /** 🧩 Pagination calculée */
      const totalPages = useMemo(() => Math.ceil(equipements.length / perPage), [equipements.length, perPage]);
      const paginatedEquipements = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return equipements.slice(start, start + perPage);
      }, [equipements, currentPage, perPage]);

      /** 🧹 Modal */
      const closeModal = useCallback(() => {
        setEditingEquipement(null);
        setIsEditing(false);
        setShowEquipementModal(false);
      }, []);

      /** ✏️ Éditer */
      const handleEditClick = useCallback((tech) => {
        setEditingEquipement(tech);
        setIsEditing(true);
        setShowEquipementModal(true);
      }, []);

      /** 🗑️ Supprimer */
      const handleTrashClick = useCallback(
        async (id) => {
          const result = await Swal.fire({
            title: "Supprimer cette equipement ?",
            text: "Cette action est irréversible.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Oui, supprimer",
            cancelButtonText: "Annuler",
          });

          if (result.isConfirmed) {
            const res = await deleteEquipement(id);
            if (res.error) {
              Swal.fire("❌ Erreur", res.message, "error");
            } else {
              Swal.fire("✅ Supprimé", res.message, "success");
              fetchEquipements();
            }
          }
        },
        [deleteEquipement, fetchEquipements]
      );
    /** 📤 Export PDF */
  const handleDownloadPdf = useCallback(() => {
    const columns = ["#", "Nom", "coût unitaire", "Quantité"];
    const rows = equipements.map((t) => [
        t.id || "—",
        t.name || "—",
        t.unit_cost || "—",
        t.quantity || "—",
    ]);
    exportTablePdf("Liste des Equipements", columns, rows);
  }, [equipements]);
  /** -------------------- 🧮 Calculs -------------------- */
    const stats = useMemo(() => {
    if (!equipements?.length) {
        return {
        totalEquipements: 0,
        totalRevenue: 0,
        totalQuantity: 0,
        totalUsage: 0,
        topByUsage: [],
        topByRevenue: [],
        };
    }

    let totalRevenue = 0;
    let totalQuantity = 0;
    let totalUsage = 0;

    const byUsage = {};
    const byRevenue = {};

    for (const s of equipements) {
        const name = s.name || "—";
        const revenue = parseFloat(s.total_revenue || 0);
        const quantity = parseFloat(s.total_quantity || 0);
        const usage = parseInt(s.usage_count || 0);

        totalRevenue += revenue;
        totalQuantity += quantity;
        totalUsage += usage;

        byUsage[name] = (byUsage[name] || 0) + usage;
        byRevenue[name] = (byRevenue[name] || 0) + revenue;
    }

    const top = (obj) =>
        Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, total]) => ({ name, total }));

    return {
        totalEquipements: equipements.length,
        totalRevenue,
        totalQuantity,
        totalUsage,
        topByUsage: top(byUsage),
        topByRevenue: top(byRevenue),
    };
    }, [equipements]);
    {/* render */}
  return (
    <>
       {/* 🔹 afficher les widgets seulement si des Equipements existent*/}
                                       {equipements.length > 0 && <EquipementsWidgets stats={stats} loading={loading}  />}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">👷 Liste des equipements</h4>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher un equipement..."
                style={{ minWidth: "240px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>
            <button onClick={() => setShowEquipementModal(true)} className="btn btn-primary">
              <i className="ik ik-user-plus me-1"></i> Ajouter
            </button>
            {equipements.length > 0 && (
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
                  <th>Coût unitaire	</th>
                  <th>Quantité	</th>
                  <th>Nombre d'utilisations</th>
                  <th>Quantité totale</th>
                  <th>Revenu total</th>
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
                ) : paginatedEquipements.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucun equipement trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedEquipements.map((t) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      <td>{t.name || "—"}</td>
                      <td>{t.unit_cost || 0}</td>
                      <td>{t.quantity || 0}</td>
                      <td>{t.usage_count || 0}</td>
                      <td>{t.total_quantity || 0}</td>
                      <td>{t.total_revenue || 0}</td>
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
              {/* 🔹 Afficher le total uniquement si des factures existent*/}
                {paginatedEquipements.length > 0 && (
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
                )}
            </table>
          </div>

          {/* Pagination */}
          {equipements.length > perPage && (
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
        <EquipementsAddModal
            show={showEquipementModal}
            onClose={closeModal}
            equipement={editingEquipement}
            isEditing={isEditing}
            onAdded={(message) => {
            fetchEquipements();
            Swal.fire("✅ Succès", message, "success");
            closeModal();
            }}
        />
    </>
  );
}
