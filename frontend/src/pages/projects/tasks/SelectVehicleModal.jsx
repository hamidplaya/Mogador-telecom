//SelectVehicleModal.jsx
import { useEffect, useState } from "react";
import { debounce } from "lodash";
import { useTasks } from "../../../context/TasksContext";
//import { useDebouncedCallback } from "use-debounce";

export default function SelectVehicleModal({ show, onClose, onSelect }) {

  const { vehicles, getVehicles } = useTasks();
  const [searchveh, setSearchveh] = useState("");

   // debounce البحث
  useEffect(() => {
    const debounced = debounce((term) => {
      getVehicles(term, 1);
    }, 400);

    debounced(searchveh);
    return () => debounced.cancel();
  }, [searchveh ]);

  // 🔹 تصفية محلية حسب البحث
  /*const filteredProjects = vehicles.filter(
    (veh) =>
      veh.name?.toLowerCase().includes(searchveh.toLowerCase())
  );*/

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          {/* 🧭 Header */}
          <div className="modal-header bg-primary text-white rounded-top-4 d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold">
              <i className="ik ik-file-text me-1"></i> Sélectionner un Voiture
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <input
                type="text"
                className="form-control w-50"
                placeholder="🔍 Rechercher (numéro ou client)..."
                value={searchveh}
                onChange={(e) => setSearchveh(e.target.value)}
              />
            </div>

            {vehicles.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune Project trouvée.
              </p>
            ) : (
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Immatriculation</th>
                    <th>Description</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((veh, idx) => (
                    <tr key={veh.id || idx}>
                        <td>{idx + 1}</td>
                        <td>{veh.name}</td>
                        <td>{veh.immatriculation}</td>
                        <td>{veh.description}</td>
                        <td>
                            <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => onSelect(veh)}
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
                onClick={() => {onClose(); setSearchveh("");}}
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
