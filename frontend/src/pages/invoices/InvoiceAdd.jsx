//InvoiceAdd.jsx
import { useEffect, useState } from "react";
import { validateInvoice } from "../../validators/Validator.js";
import { useInvoices } from "../../context/InvoicesContext.jsx";
import DevisSelectModal from "./DevisSelectModal.jsx";

export default function InvoiceAdd({ show, onClose }) {
  const { addInvoice,getLatestInvoiceNumber } = useInvoices();

  const initialInvoice = {
    number: "",
    date: "",
    status: "Draft",
    type: "",
    total_amount: 0,
    devis_ids: [],
  };

  const [invoice, setInvoice] = useState(initialInvoice);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [showDevisModal, setShowDevisModal] = useState(false);
  const [selectedDevis, setSelectedDevis] = useState([]);

  // ✅ إعادة تهيئة القيم عند غلق المودال
  const handleClose = () => {
    setInvoice(initialInvoice);
    setFormErrors({});
    setSelectedDevis([]);
    setMessage(null);
    onClose();
  };


  const handleChange = (e) =>
    setInvoice((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateInvoice(invoice);
    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const { message, errors: apiErrors } = await addInvoice(invoice);
      if (apiErrors) return setFormErrors(apiErrors);

      setMessage(message);
      setTimeout(() => handleClose(), 1200);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Une erreur est survenue.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ عند فتح المودال: تهيئة رقم وتاريخ الفاتورة
  /*useEffect(() => {
    if (show) {
      const today = new Date().toISOString().split("T")[0];
      const fetchNumber = async () => {
                try {
                    const number = await getLatestInvoiceNumber(); // async call
                    setInvoice(prev => ({ ...prev, date: today,number: number || "INV-001" }));
                } catch (err) {
                    console.error(err);
                    setInvoice(prev => ({ ...prev, date: today,number: "INV-001" }));
                }
            };
        fetchNumber();
    }
  }, [show, getLatestInvoiceNumber]);*/
  useEffect(() => {
        if (show) {
            const today = new Date().toISOString().split("T")[0];
            setInvoice(prev => ({ ...prev, date: today }));
            // لا نولّد number حتى يختار type
        }
  }, [show]);

  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
          <div className="modal-content border-0 shadow-lg rounded-4">
            {/* Header */}
            <div className="modal-header bg-primary text-white rounded-top-4">
              <h5 className="modal-title fw-bold">
                <i className="ik ik-file-text me-2"></i> Nouvelle Facture
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={handleClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body">
              {message && (
                <div
                  className={`alert ${
                    message.type === "error" ? "alert-danger" : "alert-success"
                  } text-center`}
                >
                  {message.text || message}
                </div>
              )}

              {/* Devis sélectionnés */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-secondary">🧾 Devis Sélectionnés</h6>
                <button
                  className="btn btn-outline-primary btn-sm"
                  type="button"
                  onClick={() => setShowDevisModal(true)}
                >
                  <i className="ik ik-plus me-1"></i> Sélectionner Devis
                </button>
              </div>

              {selectedDevis.length > 0 ? (
                    <table className="table table-sm table-bordered align-middle">
                        <thead className="table-light">
                        <tr>
                            <th>Numéro</th>
                            <th>Projet</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th className="text-center">Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {selectedDevis.map((d) => (
                            <tr key={d.id}>
                            <td>
                                <span className="badge bg-info">{d.number}</span>
                            </td>
                            <td>{d.project?.name}</td>
                            <td>{d.project?.client?.name}</td>
                            <td>{d.date}</td>
                            <td>{parseFloat(d.total_amount).toLocaleString()} DH</td>
                            <td className="text-center">
                                <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Désassocier ce devis"
                                onClick={() => {
                                    const updated = selectedDevis.filter((dv) => dv.id !== d.id);
                                    setSelectedDevis(updated);
                                    const total = updated.reduce(
                                    (sum, dd) => sum + parseFloat(dd.total_amount || 0),
                                    0
                                    );
                                    setInvoice({
                                    ...invoice,
                                    devis_ids: updated.map((dd) => dd.id),
                                    total_amount: total,
                                    });
                                }}
                                >
                                <i className="ik ik-trash"></i>
                                </button>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                        <tfoot>
                        <tr className="table-light fw-bold">
                            <td colSpan="4" className="text-end">
                            Total :
                            </td>
                            <td colSpan="2">
                            {selectedDevis
                                .reduce((sum, d) => sum + parseFloat(d.total_amount || 0), 0)
                                .toLocaleString()}{" "}
                            DH
                            </td>
                        </tr>
                        </tfoot>
                    </table>
                ) : (
                <p className="text-muted">Aucun devis sélectionné.</p>
            )}

              {formErrors.devis_id && (
                <small className="text-danger d-block mt-2 text-center">
                  {formErrors.devis_id[0]}
                </small>
              )}
                <br/><br/>
              {/* Formulaire */}
              <form onSubmit={handleSubmit} className="mt-4">
                <div className="row g-3">
                   <div className="row">
                        <div className="col-md-8">
                                <label className="form-label fw-semibold d-flex justify-content-between align-items-center">
                                    <span>Numéro :</span>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={async () => {
                                            if (!invoice.type) {
                                                alert("Veuillez choisir le type d'abord !");
                                                return;
                                            }
                                            const number = await getLatestInvoiceNumber(invoice.type);
                                            setInvoice(prev => ({ ...prev, number }));
                                        }}
                                    >
                                    <i className="ik ik-hash me-1"></i> Générer
                                    </button>
                                </label>

                                <div className="input-group">
                                    <input
                                        type="text"
                                        name="number"
                                        value={invoice.number}
                                        onChange={handleChange}
                                        className={`form-control ${
                                            formErrors.number ? "is-invalid" : ""
                                        }`}
                                        placeholder="Ex: INV-202510-1234"
                                    />
                                    {formErrors.number && (
                                        <div className="invalid-feedback d-block">
                                            {formErrors.number[0]}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="col-md-4">
                                    <label className="form-label fw-semibold">Type</label>
                                    <select
                                        name="type"
                                        value={invoice.type}
                                        //onChange={handleChange}
                                        onChange={async (e) => {
                                            const type = e.target.value;

                                            setInvoice(prev => ({ ...prev, type }));

                                            if (type) {
                                                const number = await getLatestInvoiceNumber(type);
                                                setInvoice(prev => ({ ...prev, number }));
                                            }
                                        }}
                                        className={`form-control ${
                                            formErrors.number ? "is-invalid" : ""
                                        }`}
                                    >
                                        <option value=""></option>
                                        <option value="HT">HT</option>
                                        <option value="TTC">TTC</option>
                                    </select>
                                    {formErrors.type && (
                                        <div className="invalid-feedback d-block">
                                            {formErrors.type[0]}
                                        </div>
                                    )}
                            </div>
                    </div>
                    <div className="row">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Date</label>
                            <input
                            type="date"
                            name="date"
                            value={invoice.date}
                            onChange={handleChange}
                            className={`form-control ${
                                formErrors.date ? "is-invalid" : ""
                            }`}
                            />
                            {formErrors.date && (
                            <div className="invalid-feedback">
                                {formErrors.date[0]}
                            </div>
                            )}
                        </div>

                        <div className="col-md-6">
                                <label className="form-label fw-semibold">Statut</label>
                                <select
                                    name="status"
                                    value={invoice.status}
                                    onChange={handleChange}
                                    className="form-select"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Sent">Sent</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Canceled">Canceled</option>
                                </select>
                        </div>
                    </div>

                </div>

                <div className="text-end mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "⏳ En cours..." : "💾 Ajouter"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-light border ms-2 px-4"
                    onClick={handleClose}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Sélection Devis */}
      {showDevisModal && (
            <DevisSelectModal
                show={showDevisModal}
                onClose={() => setShowDevisModal(false)}
                onSelect={(devisList) => {
                setSelectedDevis(devisList);
                const total = devisList.reduce(
                    (sum, d) => sum + parseFloat(d.total_amount || 0),
                    0
                );
                setInvoice((prev) => ({
                    ...prev,
                    devis_ids: devisList.map((d) => d.id),
                    total_amount: total,
                }));
                }}
            />
        )}
      <style jsx="true">{`
        .modal-content {
          animation: fadeInUp 0.3s ease;
        }
        @keyframes fadeInUp {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
