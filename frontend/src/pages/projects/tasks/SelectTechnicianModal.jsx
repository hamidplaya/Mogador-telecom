//SelectTechnicianModal.jsx
import { useEffect, useState } from "react";
import { debounce } from "lodash";
import { useTasks } from "../../../context/TasksContext";

export default function SelectTechnicianModal({ show, onClose, onSelect }) {
  const { technicians, getTechnicians } = useTasks();
  const [search, setSearch] = useState("");

  useEffect(() => {
    const debounced = debounce((term) => {
      getTechnicians(term, 1);
    }, 400);

    debounced(search);
    return () => debounced.cancel();
  }, [search]);

  if (!show) return null;

  /*const filteredTechnicians = technicians.filter((tech) =>
    tech.name?.toLowerCase().includes(search.toLowerCase())
  );*/

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          {/* 🧭 Header */}
          <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
              <i className="ik ik-user-check me-1"></i> Sélectionner un Technicien
            </h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="🔍 Rechercher un technicien..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {technicians.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucun technicien trouvé.
              </p>
            ) : (
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Type</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {technicians.map((tech, idx) => (
                    <tr key={tech.id}>
                      <td>{idx + 1}</td>
                      <td>{tech.name}</td>
                      <td>{tech.type_level}</td>
                      <td>{tech.phone}</td>
                      <td>{tech.address}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onSelect(tech)}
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
            <button
              className="btn btn-secondary"
              onClick={() => {
                onClose();
                setSearch("");
              }}
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
