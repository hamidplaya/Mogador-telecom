//SelectProjectModal.jsx
import { useEffect, useState } from "react";
import { debounce } from "lodash";
import { useExpenses } from "../../context/ExpensesContext";
//import { useDebouncedCallback } from "use-debounce";

export default function SelectProjectModal({ show, onClose, onSelect }) {

  const { projects, getProjects } = useExpenses();
  const [searchprj, setSearchprj] = useState("");

   // debounce البحث
  useEffect(() => {
    const debounced = debounce((term) => {
      getProjects(term, 1);
    }, 400);

    debounced(searchprj);
    return () => debounced.cancel();
  }, [searchprj, getProjects]);

  // 🔹 تصفية محلية حسب البحث
  const filteredProjects = projects.filter(
    (prj) =>
      prj.name?.toLowerCase().includes(searchprj.toLowerCase()) ||
      prj.client?.name.toLowerCase().includes(searchprj.toLowerCase())
  );

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow-lg border-0">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              <i className="ik ik-file-text me-1"></i> Sélectionner un Project
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <input
                type="text"
                className="form-control w-50"
                placeholder="🔍 Rechercher (numéro ou client)..."
                value={searchprj}
                onChange={(e) => setSearchprj(e.target.value)}
              />
            </div>

            {filteredProjects.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune Project trouvée.
              </p>
            ) : (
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
                  {filteredProjects.map((prj, idx) => (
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
                      <td>{parseFloat(prj.total_cost).toLocaleString()}</td>
                      <td>{prj.total_expenses || 0}</td>
                      <td>{prj.profit || 0}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onSelect(prj)}
                        >
                          <i className="ik ik-check"></i> Choisir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary"
                //onClick={onClose}
                onClick={() => {onClose(); setSearchprj("");}}
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
