//BankAccountsList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import { debounce } from "lodash";
import Pagination from "../../components/Pagination";
import { exportDevisListPdf } from "../../print/exportDevisListPdf";
import { useBankAccounts } from "../../context/BankAccountContext";
import BankAccountsModal from "./BankAccountsModal";

export default function BankAccountsList() {
  const {
    bankAccounts,
    deleteBankAccount,
    fetchBankAccounts,
    loading,
    pagination,
  } = useBankAccounts();

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ success: null, error: null });
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  //const path = Route_AdvanceExpenses;

  /* --------------------------------------------
   *   🔍 SEARCH with Debounce
   -------------------------------------------- */
  const debouncedSearch = useMemo(
    () =>
        debounce((term) => {
        fetchBankAccounts({
            page: 1,
            search: term,
            perPage: pagination.per_page, // يستعمل القيمة الحالية فقط
        });
        }, 500),
    [fetchBankAccounts] // ← فقط هذا
  );

  useEffect(() => {
    if (search.length === 0 || search.length > 2) {
      debouncedSearch(search);
    }
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  // load first page
  useEffect(() => {
    fetchBankAccounts({
      page: 1,
      search: "",
      perPage: pagination.per_page || 10,
    });
  }, []);

  /* --------------------------------------------
   *   🧾 Pagination Backend
   -------------------------------------------- */
  const handlePageChange = (page) => {
    fetchBankAccounts({
      page,
      search,
      perPage: pagination.per_page,
    });
  };

  const handlePerPageChange = (size) => {
    fetchBankAccounts({
      page: 1,
      search,
      perPage: size === "all" ? "all" : Number(size),
    });
  };

  /* --------------------------------------------
   *   (TOTAL)
   -------------------------------------------- */
    const totals = useMemo(() => {
    // total OpeningBalance
    const OpeningBalance = bankAccounts.reduce(
        (sum, p) => sum + parseFloat(p.opening_balance || 0),
        0
    );

    return {
        OpeningBalance,
    };
    }, [bankAccounts]);

  /* --------------------------------------------
   *   🧹 Modal Controls
   -------------------------------------------- */
  const closeModal = () => {
    setEditingItem(null);
    setIsEditing(false);
    setShowModal(false);
  };

  const handleEditClick = (bankAccount) => {
    setEditingItem(bankAccount);
    setIsEditing(true);
    setShowModal(true);
  };

  /* --------------------------------------------
   *   ❌ DELETE bankAccount
   -------------------------------------------- */
  const handleTrashClick = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Supprimer cette Compte bancaire ?",
        text: "Cette action est irréversible.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (result.isConfirmed) {
        const res = await deleteBankAccount(id);
        if (res.error) {
          Swal.fire("❌ Erreur", res.message, "error");
        } else {
          Swal.fire("✅ Supprimé", res.message, "success");
          fetchBankAccounts({ page: pagination.current_page });
        }
      }
    },
    [deleteBankAccount, fetchBankAccounts, pagination.current_page]
  );

  /* --------------------------------------------
   *   📤 PDF EXPORT
   -------------------------------------------- */
      const [pdfOrientation, setPdfOrientation] = useState("portrait");

      const handleDownloadPdf = useCallback(() => {
        const columns = ["ID", "Le titulaire", "Nom de la banque", "Numéro de compte", "Devise", "Solde d'ouverture","Etat"];
        const rows = bankAccounts.map((a) => [
            a.id,
            a.name || "—",
            a.bank_name || "—",
            a.account_number || "—",
            a.currency || "—",
            a.opening_balance || "—",
            a.is_active || "—",
        ]);

        exportDevisListPdf("Liste des Comptes bancaires", columns, rows, {
                orientation: pdfOrientation, // ✅ direction choisie
                totals: {                     // ✅ regroupé proprement
                    OpeningBalance: totals.OpeningBalance,
                },
        });
      }, [bankAccounts, pdfOrientation, totals]);

  /* --------------------------------------------
   *   🖼️ RENDER
   -------------------------------------------- */
  return (
    <>
        {/* 🔹 afficher les widgets seulement si des avances existent
                                    {bankAccounts.length > 0 && <BankAccountsWidgets totals={totals} loading={loading} />}*/}
      <div className="card shadow-sm border-0">
        {/* Header */}
        <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap">
          <h4 className="mb-2 mb-md-0">💰 Liste des Comptes bancaires</h4>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="position-relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control ps-4"
                placeholder="🔍 Rechercher une Comptes bancaires..."
                style={{ minWidth: "240px" }}
              />
              {loading && (
                <div
                  className="spinner-border spinner-border-sm text-primary position-absolute"
                  style={{ right: "10px", top: "8px" }}
                ></div>
              )}
            </div>

            {/* Add Button */}
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary"
            >
              <i className="ik ik-plus me-1"></i> Ajouter
            </button>

            {/* 🔹 impression */}
            <select
                className="form-select form-select-sm"
                value={pdfOrientation}
                onChange={(e) => setPdfOrientation(e.target.value)}
                style={{ width: "130px" }}
            >
                <option value="portrait">📄 Portrait</option>
                <option value="landscape">🖼️ Paysage</option>
            </select>
            <button onClick={handleDownloadPdf} className="btn btn-outline-primary">
                <i className="ik ik-printer"></i> Imprimer
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="card-body p-0">
          {/* ✅ Messages */}
          {message.error && (
            <div className="alert alert-warning alert-dismissible fade show">
              {message.error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessage({ ...message, error: null })}
              ></button>
            </div>
          )}
          {message.success && (
            <div className="alert alert-success">{message.success}</div>
          )}

          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Le titulaire</th>
                  <th>Nom de la banque</th>
                  <th>Numéro de compte</th>
                  <th>Devise</th>
                  <th>Solde d'ouverture</th>
                  <th>Etat</th>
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
                ) : bankAccounts.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-4">
                      Aucune Compte bancaire trouvée.
                    </td>
                  </tr>
                ) : (
                  bankAccounts.map((a) => (
                    <tr key={a.id}>
                        <td>{a.id}</td>
                        <td>{a.name}</td>
                        <td>{a.bank_name}</td>
                        <td>{a.account_number}</td>
                        <td>{a.currency}</td>
                        <td>{parseFloat(a.opening_balance || 0).toFixed(2)}</td>
                        <td>
                            {a.is_active ? (
                            <span className="badge bg-success">Actif</span>
                            ) : (
                            <span className="badge bg-secondary">Inactif</span>
                            )}
                        </td>

                        <td>
                            <div className="btn-group">

                                <button
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEditClick(a)}
                                >
                                <i className="ik ik-edit"></i>
                                </button>
                                <button
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleTrashClick(a.id)}
                                >
                                <i className="ik ik-trash-2"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Backend */}
          <div className="d-flex justify-content-between align-items-center p-3 border-top">
            <div>
              <label>Afficher</label>
              <select
                className="form-select form-select-sm w-auto d-inline ms-2"
                value={pagination.per_page}
                onChange={(e) => handlePerPageChange(e.target.value)}
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
                <option value="all">All</option>
              </select>
            </div>

            <Pagination
              currentPage={pagination.current_page}
              totalPages={pagination.last_page}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>

      {/* Add/Edit Modal*/}
      {showModal && (
        <BankAccountsModal
          show={showModal}
          onClose={closeModal}
          isEditing={isEditing}
          selectedBankAccount={editingItem}
          onAdded={(msg) => {
            fetchBankAccounts({
              page: pagination.current_page,
              search,
              perPage: pagination.per_page,
            });
            setMessage({ type: "success", text: msg });
            setEditingItem(null);
            setIsEditing(false);
          }}
        />
      )}
    </>
  );
}
