//UsersAdminList.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";
import { Route_Dashboard } from "../../router";
import { useUsersAdmins } from "../../context/UsersAdminContext";
import { debounce } from "lodash";
import Swal from "sweetalert2";
import Pagination from "../../components/Pagination";
import UsersAddModal from "./UsersAddModal";

export default function UsersAdminList() {
  const { user } = useAuth();
  const { users, deleteUser, fetchUsers, loading, toggleActive } = useUsersAdmins();

  // حماية إضافية من جهة الواجهة (حتى لو الباك يحمي)
  if (user && user.role !== "admin") {
    return <Navigate to={Route_Dashboard} replace />;
  }

  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // 🔍 تحسين البحث (Debounce)
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        fetchUsers({ search: term });
        setCurrentPage(1); // رجوع للصفحة الأولى مع البحث
      }, 500),
    [fetchUsers]
  );

  useEffect(() => {
    // تحميل أولي
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return debouncedSearch.cancel;
  }, [search, debouncedSearch]);

  /** ---------------- Edit User ---------------- */
  const handleEditClick = useCallback((u) => {
    setEditingUser(u);
    setIsEditing(true);
    setShowUserModal(true);
  }, []);

  /** ---------------- Close Modal ---------------- */
  const closeUserAddModal = useCallback(() => {
    setEditingUser(null);
    setIsEditing(false);
    setShowUserModal(false);
  }, []);

  /** ---------------- Pagination ---------------- */
  const totalPages = useMemo(
    () => Math.ceil(users.length / perPage) || 1,
    [users.length, perPage]
  );

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return users.slice(start, start + perPage);
  }, [users, currentPage, perPage]);

  /** ---------------- Delete User ---------------- */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer cet utilisateur ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteUser(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchUsers();
        }
      }
    },
    [deleteUser, fetchUsers]
  );

  /** ---------------- Toggle Active ---------------- */
  const handleToggleActive = useCallback(
    async (u) => {
      const res = await toggleActive(u.id);
      if (res?.error) {
        Swal.fire("❌ Erreur", res.error, "error");
      } else {
        Swal.fire("✅ Succès", "Statut mis à jour", "success");
        fetchUsers();
      }
    },
    [toggleActive, fetchUsers]
  );

  if (loading && users.length === 0)
    return <div>Chargement des utilisateurs...</div>;

  return (
    <>
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">👥 Liste des utilisateurs</h4>
          <div className="d-flex align-items-center gap-2">
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-5"
                placeholder="🔍 Rechercher un utilisateur..."
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "10px" }}
                ></div>
              )}
            </div>
            {/* Bouton ajouter */}
            <button
              onClick={() => {
                setEditingUser(null);
                setIsEditing(false);
                setShowUserModal(true);
              }}
              className="btn btn-primary"
            >
              <i className="ik ik-user-plus me-1"></i> Ajouter
            </button>

            {/* PDF (à connecter plus tard) */}
            {users.length > 0 && (
              <button
                // onClick={handleDownloadPdf}
                className="btn btn-outline-secondary btn-sm"
              >
                <i className="ik ik-printer me-1"></i> Exporter PDF
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Photo</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Actif</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && users.length === 0 ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan="6" className="py-3">
                        <div className="placeholder-glow">
                          <span className="placeholder col-12"></span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => (
                    <tr key={u.id}>
                      <th scope="row">{u.id}</th>
                      <td>
                        <img
                            src={
                            u.profile_photo_url || "/images/default-avatar.png"
                            }
                            alt={u.name}
                            className="rounded-circle border"
                            style={{ width: 40, height: 40, objectFit: "cover" }}
                        />
                      </td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                      <td>
                            {u.id === user.id ? (
                                // 🛡️ لا يمكن تعطيل الحساب الشخصي
                                <span className="badge bg-success">
                                Actif (vous)
                                </span>
                            ) : (
                                <button
                                className={`btn btn-sm ${
                                    u.is_active ? "btn-success" : "btn-warning"
                                }`}
                                onClick={() => handleToggleActive(u)}
                                >
                                {u.is_active ? "Actif" : "Inactif"}
                                </button>
                            )}
                        </td>
                        <td className="text-end">
                            {u.id === user.id ? (
                                // 🛡️ لا يمكن حذف الحساب الشخصي
                                <span className="text-muted small">
                                Action non disponible pour votre compte
                                </span>
                            ) : (
                                <div className="btn-group" role="group">
                                <button
                                    className="btn btn-sm btn-outline-primary"
                                    title="Modifier"
                                    onClick={() => handleEditClick(u)}
                                >
                                    <i className="ik ik-edit"></i>
                                </button>
                                <button
                                    className="btn btn-sm btn-outline-danger"
                                    title="Supprimer"
                                    onClick={() => handleTrashClick(u.id)}
                                >
                                    <i className="ik ik-trash-2"></i>
                                </button>
                                </div>
                            )}
                        </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {users.length > perPage && (
            <div className="d-flex justify-content-between align-items-center p-3 border-top">
              <div className="d-flex align-items-center gap-3">
                <label className="mb-0">Afficher</label>
                <select
                  className="form-select form-select-sm w-auto"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(parseInt(e.target.value, 10));
                    setCurrentPage(1);
                  }}
                >
                  {[5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <small className="text-muted">
                  Page {currentPage} sur {totalPages}
                </small>
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modal add/edit */}
      <UsersAddModal
        show={showUserModal}
        onClose={closeUserAddModal}
        user={editingUser}
        isEditing={isEditing}
        onAdded={(message) => {
          fetchUsers();
          Swal.fire("✅ Succès", message, "success");
        }}
      />
    </>
  );
}
