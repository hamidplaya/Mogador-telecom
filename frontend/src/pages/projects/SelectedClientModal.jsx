//SelectedClientModal.jsx

import { useEffect, useState, useCallback, useMemo } from "react";
import { debounce } from "lodash";
import { useProjects } from "../../context/ProjectsContext";
import Pagination from "../../components/Pagination";
import ClientsAddModal from "../clients/ClientsAddModal";
import { ClientProvider } from "../../context/ClientContext";

export default function SelectedClientModal({ show, onClose, onSelect }) {
  const { clients, getClients } = useProjects();
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  /** -------------------- 🔎 Debounced Search -------------------- */
  const fetchInvoicesDebounced = useCallback(
    debounce((term) => {
      getClients(term, 1);
    }, 400),
    [getClients]
  );

  useEffect(() => {
    if (show) {
      fetchInvoicesDebounced(search);
    }
    return () => fetchInvoicesDebounced.cancel();
  }, [search, show, fetchInvoicesDebounced]);

  /** -------------------- 🔄 Reset state on modal close -------------------- */
  const handleClose = useCallback(() => {
    setSearch("");
    onClose?.();
  }, [onClose]);

  /*pagination*/

  // 📄 حساب الصفحات
    const totalPages = useMemo(() => Math.ceil(clients.length / perPage), [clients.length, perPage]);
    const paginatedClients = useMemo(() => {
      const start = (currentPage - 1) * perPage;
      return clients.slice(start, start + perPage);
    }, [clients, currentPage, perPage]);

    /*-- Add Client Modal State --*/

    const [showAddClient, setShowAddClient] = useState(false);


  if (!show) return null;

  return (
    <>
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">

        {/* Header */}
        <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
                <i className="ik ik-file-text me-2"></i> Sélectionner un Client
            </h5>

            <div className="d-flex gap-2">
                <button
                type="button"
                className="btn-close btn-close-white"
                onClick={handleClose}
                />
            </div>
        </div>

          {/* Body */}
          <div className="modal-body">
            <div className="input-group mb-3">
              <span className="input-group-text bg-light">🔎</span>
              <input
                type="text"
                className="form-control"
                placeholder="Rechercher par numéro, projet ou client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
               <button
                    className=" btn btn-primary"
                    onClick={() => setShowAddClient(true)}
                >
                    <i className="ik ik-user-plus me-1"></i> Ajouter Client
                </button>
            </div>

            {clients.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune client trouvée.
              </p>
            ) : (
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Tel</th>
                    <th>Adresse</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedClients.map((clt, idx) => {
                    return (
                      <tr key={clt.id}>
                        <td>{idx + 1}</td>
                        <td>{clt.name}</td>
                        <td>{clt.phone}</td>
                        <td>{clt.address}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => {onSelect(clt);}}
                          >
                            <i className="ik ik-check"></i> Choisir
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {/* Pagination */}
        {clients.length > perPage && (
          <div className="d-flex justify-content-between align-items-center p-3 border-top">

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        )}
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={handleClose}>
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
        {/* ➕ Modal d’ajout client */}
        <ClientProvider>
            <ClientsAddModal
                show={showAddClient}
                onClose={() => setShowAddClient(false)}
                client={null}
                isEditing={false}
                onAdded={(message) => {
                    getClients();         // 🔄 إعادة تحميل اللائحة
                    setShowAddClient(false);
                }}
            />
        </ClientProvider>
    </>
  );
}
