//SelectBankModal.jsx
import { useEffect, useState } from "react";
import { debounce } from "lodash";
import { useBankAccounts } from "../../context/BankAccountContext";

export default function SelectBankModal({ show, onClose, onSelect }) {
  const { bankAccounts, fetchBankAccounts } = useBankAccounts();
  const [search, setSearch] = useState("");

  useEffect(() => {
    const debounced = debounce((term) => {
      fetchBankAccounts(1,term);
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
              <i className="ik ik-user-check me-1"></i> Sélectionner une Bank
            </h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="🔍 Rechercher une bank..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {bankAccounts.length === 0 ? (
              <p className="text-muted text-center py-3">
                Aucune bank trouvé.
              </p>
            ) : (
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Le titulaire</th>
                    <th>Nom de la banque</th>
                    <th>Numéro de compte</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {bankAccounts.map((bk, idx) => (
                    <tr key={bk.id}>
                      <td>{idx + 1}</td>
                      <td>{bk.name}</td>
                      <td>{bk.bank_name}</td>
                      <td>{bk.account_number}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => onSelect(bk)}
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
