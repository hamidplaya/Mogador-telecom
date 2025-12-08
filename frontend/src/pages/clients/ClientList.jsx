// ClientList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { useClients } from "../../context/ClientContext";
import { exportTablePdf } from "../../api/pdfExporter";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Route_Clientdashboard } from "../../router";
import { debounce } from "lodash";
import ClientsWidgets from "./ClientsWidgets";
import ClientsAddModal from "./ClientsAddModal";
import Pagination from "../../components/Pagination";

export default function ClientList() {

  const { clients, deleteClient, fetchClients, importClients, loading } = useClients();
  const path_Clientdashboard = Route_Clientdashboard;

  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [showClientModal, setshowClientModal] = useState(false);

  // 🔍 تحسين البحث (Debounce + بدون fetch مزدوج)
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        fetchClients({ search: term });
      }, 500),
    [fetchClients]
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return debouncedSearch.cancel;
  }, [search, debouncedSearch]);

  /** -------------------- close Client AddModal -------------------- */

  const closeClientAddModal = useCallback(() => {
    setEditingClient(null);
    setIsEditing(false);
    setshowClientModal(false);
  }, []);
  /** ---------------- Edit Client ---------------- */
    const [editingClient, setEditingClient] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleEditClick = useCallback((clt) => {
        setEditingClient(clt);
        setIsEditing(true);
        setshowClientModal(true);
    }, []);
  /** -------------------- 🧮 Totals -------------------- */
    const totals = useMemo(() => {
    // Montant Total
    const TotalAmount = clients.reduce(
        (sum, p) => sum + parseFloat(p.stats.total_amount || 0),
        0
    );
    // Montant Payé
    const PaidAmount = clients.reduce(
        (sum, p) => sum + parseFloat(p.stats.paid_amount || 0),
        0
    );
    // Reste
    const Remaining = TotalAmount - PaidAmount;

    // totals By Client
    const totalsByClient = Object.values(
        clients.reduce((acc, p) => {
            const clientName = p.name || "Inconnu";
            const TotalAmount = parseFloat(p.stats.total_amount || 0);
            const PaidAmount = parseFloat(p.stats.paid_amount || 0);
            const Remaining = TotalAmount - PaidAmount;

            if (!acc[clientName]) {
            acc[clientName] = {
                name: clientName,
                total: 0,
                TotalAmount: 0,
                PaidAmount: 0,
                Remaining: 0,
                count: 0,
            };
            }

            acc[clientName].total += TotalAmount;
            acc[clientName].TotalAmount += TotalAmount;
            acc[clientName].PaidAmount += PaidAmount;
            acc[clientName].Remaining += Remaining;
            acc[clientName].count += 1;

            return acc;
        }, {})
    ).sort((a, b) => b.TotalAmount - a.TotalAmount);

    return {
        TotalAmount,
        PaidAmount,
        Remaining,
        totalsByClient,
    };
    }, [clients]);

  // 📄 حساب الصفحات
  const totalPages = useMemo(() => Math.ceil(clients.length / perPage), [clients.length, perPage]);
  const paginatedClients = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return clients.slice(start, start + perPage);
  }, [clients, currentPage, perPage]);

    /** -------------------- 🗑️ Handle Delete Client -------------------- */
  // 🗑️ حذف العميل
  const handleTrashClick = useCallback(async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ce client ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Oui, supprimer",
      cancelButtonText: "Annuler",
    });

    if (result.isConfirmed) {
      const res = await deleteClient(id);
      if (res.error) {
        // ❌ رسالة الخطأ القادمة من السيرفر
        Swal.fire("❌ Erreur", res.message, "error");
      } else {
        // ✅ نجاح الحذف
        Swal.fire("✅ Supprimé", res.message, "success");
        fetchClients();
      }
    }
  }, [deleteClient, fetchClients]);

  // 📤 Export PDF
  const handleDownloadPdf = useCallback(() => {
    const columns = ["#", "Nom", "Téléphone", "Email", "Adresse"];
    const rows = clients.map((c) => [c.id, c.name, c.phone, c.email, c.address]);
    exportTablePdf("Liste des Clients", columns, rows);
  }, [clients]);

  // 📥 Importation Excel
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await importClients(formData);
      await fetchClients();
      Swal.fire("✅ Importation réussie", res.message, "success");
    } catch (error) {
      Swal.fire("❌ Erreur", "Échec de l'importation du fichier.", "error");
    }
  };

  return (
    <>
    {/* 🔹 afficher les widgets seulement si des clients existent */}
                                {clients.length > 0 && <ClientsWidgets totals={totals} />}
    <div className="card shadow-sm border-0">
      {/* Header */}
      <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
        <h4 className="mb-2 mb-md-0">👥 Liste des Clients</h4>
        <div className="d-flex align-items-center gap-2">
          <div className="position-relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control ps-5"
              placeholder="🔍 Rechercher un client..."
            />
            {loading && (
              <div
                className="spinner-border spinner-border-sm text-primary position-absolute"
                style={{ right: "10px", top: "10px" }}
              ></div>
            )}
          </div>
          {/* add */}
            <button
                onClick={() => setshowClientModal(true)}
                className="btn btn-primary"
            >
            <i className="ik ik-user-plus me-1"></i> Ajouter
            </button>
          {/* PDF */}
          {clients.length > 0 && (
            <div className="p-3 border-top d-flex justify-content-end">
                <button onClick={handleDownloadPdf} className="btn btn-outline-secondary btn-sm">
                <i className="ik ik-printer me-1"></i> Exporter PDF
                </button>
            </div>
           )}
           {/* Importation */}
          <input
            type="file"
            id="importFile"
            accept=".xlsx,.xls,.csv"
            style={{ display: "none" }}
            onChange={handleImport}
          />
          <label htmlFor="importFile" className="btn btn-outline-primary">
            <i className="ik ik-upload-cloud me-1"></i> Importer
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Email</th>
                <th>Adresse</th>
                <th>Montant Total</th>
                <th>Montant Payé</th>
                <th>Reste</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan="7" className="py-3">
                      <div className="placeholder-glow">
                        <span className="placeholder col-12"></span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : paginatedClients.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    Aucun client trouvé.
                  </td>
                </tr>
              ) : (
                paginatedClients.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.id}</th>
                    <td>
                      <Link
                        to={path_Clientdashboard.replace(":clientId", c.id)}
                        className="btn btn-link text-primary p-0"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td>{c.phone || "—"}</td>
                    <td>{c.email || "—"}</td>
                    <td>{c.address || "—"}</td>
                    <td>{c.stats.total_amount || "0"}</td>
                    <td>{c.stats.paid_amount || "0"}</td>
                    <td>{c.stats.remaining || "0"}</td>
                    <td>
                        <div className="btn-group" role="group">
                            <button
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleTrashClick(c.id)}
                            >
                                <i className="ik ik-trash-2"></i>
                            </button>

                            <button
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEditClick(c)}
                                role="button"
                            >
                                <i className="ik ik-edit"></i>
                            </button>
                        </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* 🔹 Afficher le total uniquement si des factures existent */}
                {paginatedClients.length > 0 && (
                <tfoot className="table-light fw-bold">
                    <tr>
                        <td colSpan="5" className="text-end">
                            Total :
                        </td>
                        <td className="text-dark text-center">{totals.TotalAmount.toFixed(2)} DH</td>
                        <td className="text-success text-center">{totals.PaidAmount.toFixed(2)} DH</td>
                        <td className="text-danger text-center">{totals.Remaining.toFixed(2)} DH</td>
                        <td colSpan="3"></td>
                    </tr>
                </tfoot>
                )}
          </table>
        </div>

        {/* Pagination */}
        {clients.length > perPage && (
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
    {/* Client Add Modal*/}
        <ClientsAddModal
            show={showClientModal}
            onClose={closeClientAddModal}
            client={editingClient}
            isEditing={isEditing}
            onAdded={(message) => {
                fetchClients(); // ✅ تحديث البيانات مباشرة من الـ context
                Swal.fire("✅ l'Ajouter réussie", message, "success");
                setEditingClient(null);
                setIsEditing(false);
            }}
        />
    </>
  );
}
