//SelectedProjectModal.jsx
import { useCallback, useEffect, useState } from "react";
import { debounce } from "lodash";
import { useDevis } from "../../context/DevisContext";
import ProjectAddModal from "../projects/ProjectAddModal";
import AlertMessage from "../alerts/AlertMessage";
import { ProjectsProvider } from "../../context/ProjectsContext";

export default function SelectedProjectModal({ show, onClose, onSelect, client = null }) {
  const { projects, getProjects, pagination } = useDevis();
  const [searchprj, setSearchprj] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [addMessage, setAddMessage] = useState(null);
  const [showProjectModal, setshowProjectModal] = useState(false);

  // Debounce Search
  useEffect(() => {
    if (show && client?.id) {
        const debounced = debounce((term) => {
        getProjects(client.id, term, 1);
        }, 400);

        debounced(searchprj);
        return () => debounced.cancel();
    }
  }, [searchprj, getProjects, client, show]);

  /* === Auto-hide messages === */
  useEffect(() => {
    if (addMessage) {
      const timer = setTimeout(() => setAddMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [addMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  if (!show) return null;

  /* render */
  return (
    <>
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">

          {/* Header */}
          <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
              <i className="ik ik-file-text me-1"></i> Sélectionner un Project
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body">
            <AlertMessage message={errorMessage} type="warning" onClose={() => setErrorMessage(null)} />
            <AlertMessage message={addMessage} type="success" onClose={() => setAddMessage(null)} />
            {/* Search */}
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <input
                type="text"
                className="form-control w-50"
                placeholder="🔍 Rechercher..."
                value={searchprj}
                onChange={(e) => setSearchprj(e.target.value)}
              />
                <button
                    className="btn btn-success"
                    onClick={() => setshowProjectModal(true)}
                >
                    <i className="ik ik-briefcase me-1"></i>Ajouter projet
                </button>
            </div>

            {/* Table */}
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Status</th>
                  <th>Client</th>
                  <th>Coût Total</th>
                  <th>Dépenses</th>
                  <th>Bénéfice</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {projects[0]?.client_id  ? (
                  projects.map((prj, idx) => (
                    <tr key={prj.id}>
                      <td>{idx + 1}</td>
                      <td>{prj.name}</td>

                      <td>
                        <span
                          className={`badge bg-${
                            prj.status === "Paid"
                              ? "success"
                              : prj.status === "Draft"
                              ? "secondary"
                              : "warning"
                          }`}
                        >
                          {prj.status}
                        </span>
                      </td>

                      <td>{prj.client?.name || "—"}</td>

                      <td>{Number(prj.total_cost || 0).toLocaleString()} DH</td>
                      <td>{Number(prj.total_expenses || 0).toLocaleString()} DH</td>
                      <td>{Number(prj.profit || 0).toLocaleString()} DH</td>

                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onSelect(prj)}
                        >
                          <i className="ik ik-check"></i> Choisir
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="text-muted text-center">
                    <td colSpan={8} className="py-3">
                      Aucune Project trouvée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSearchprj("");
                onClose();
              }}
            >
              Fermer
            </button>
          </div>

        </div>
      </div>
    </div>
    {/* Project Add Modal*/}
        <ProjectsProvider>
          <ProjectAddModal
                show={showProjectModal}
                onClose={() => setshowProjectModal(false)}
                client={client}
                project={null}
                isEditing={false}
                onAdded={(message) => {
                    getProjects(client.id, "", 1); // ✅ تحديث البيانات مباشرة من الـ context
                    setAddMessage(message);
                    setErrorMessage(null);
                    setTimeout(() => setAddMessage(null), 3000); // 🔄 تنظيف الرسالة بعد 3 ثواني
                }}
            />
        </ProjectsProvider>
    </>
  );
}
