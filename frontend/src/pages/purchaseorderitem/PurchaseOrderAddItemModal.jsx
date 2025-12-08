//PurchaseOrderAddItemModal.jsx
import { useState, useEffect } from "react";
import { validateDevisDetailAddService, validatePurchaseOrderItem } from "../../validators/Validator";
import { useParams } from "react-router-dom";
import { usePurchaseOrderItems } from "../../context/PurchaseOrderItemsContext";
import SelectedServiceModal from "../devisdetail/SelectedServiceModal";
import SelectedEquipmentModal from "../devisdetail/SelectedEquipmentModal";
import { DevisDetailProvider } from "../../context/DevisDetailContext";

const EMPTY_FORM = {
  purchase_order_id: null,
  item_type: "",
  item_id: "",
  quantity: "",
  unit_price: "",
};

export default function PurchaseOrderAddItemModal({
  show,
  onClose,
  purchaseOrderItem = null,
  isEditing = false,
  onAdded,
}) {
  const { addPurchaseOrderItem, updatePurchaseOrderItem } = usePurchaseOrderItems();
  const [loading, setLoading] = useState(false);
  const { PurchaseOrderId } = useParams();

  /* Service / Equipment selectors */
  const [showSelectServiceModal, setShowSelectServiceModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [showSelectEquipmentModal, setShowSelectEquipmentModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  /* form state */
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  /* populate form when modal opens or when editing */
  useEffect(() => {
    if (!show) return;

    if (isEditing && purchaseOrderItem) {
      // fill form from purchaseOrderItem (editing)
      setForm({
        id: purchaseOrderItem.id ?? null,
        item_type: purchaseOrderItem.item_type ?? "",
        item_id: purchaseOrderItem.item_id ?? "",
        purchase_order_id: purchaseOrderItem.purchase_order_id ?? PurchaseOrderId ?? null,
        quantity: String(purchaseOrderItem.quantity ?? ""),
        unit_price: String(purchaseOrderItem.unit_price ?? ""),
      });

      // set selected item for convenience
      if (purchaseOrderItem.item_type === "Service") {
        setSelectedService(purchaseOrderItem.item ?? null);
        setSelectedEquipment(null);
      } else if (purchaseOrderItem.item_type === "Equipment") {
        setSelectedEquipment(purchaseOrderItem.item ?? null);
        setSelectedService(null);
      } else {
        setSelectedService(null);
        setSelectedEquipment(null);
      }
    } else {
      // adding new item => reset cleanly and set purchase_order_id
      setForm({
        ...EMPTY_FORM,
        purchase_order_id: PurchaseOrderId ? Number(PurchaseOrderId) : null,
      });
      setSelectedService(null);
      setSelectedEquipment(null);
    }

    setFormErrors({});
    setFeedback({ type: "", message: "" });
  }, [show, isEditing, purchaseOrderItem, PurchaseOrderId]);

  /* ensure selected sync when item_type changed */
  useEffect(() => {
    if (form.item_type === "Service") {
      setSelectedEquipment(null);
      setForm({
        ...form,
        item_id: "",
      });
    } else if (form.item_type === "Equipment") {
      setSelectedService(null);
      setForm({
        ...form,
        item_id: "",
      });
    }
  }, [form.item_type]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare numeric fields as numbers for validation & payload
    const prepared = {
      ...form,
      quantity: form.quantity === "" ? "" : Number(form.quantity),
      unit_price: form.unit_price === "" ? "" : Number(form.unit_price),
      item_id: form.item_id || (form.item_type === "Service" ? selectedService?.id : selectedEquipment?.id) || null,
    };

    const validationErrors = validatePurchaseOrderItem(prepared);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    // compute total_price
    const qty = Number(prepared.quantity) || 0;
    const unit = Number(prepared.unit_price) || 0;
    const total_price = +(qty * unit).toFixed(2);

    // final payload format expected by API
    const payload = {
      purchase_order_id: Number(prepared.purchase_order_id),
      item_type: prepared.item_type,
      item_id: Number(prepared.item_id),
      quantity: qty,
      unit_price: unit,
      total_price,
    };

    setLoading(true);
    setFormErrors({});
    setFeedback({ type: "", message: "" });

    try {
      let response;
      if (isEditing && purchaseOrderItem && purchaseOrderItem.id) {
        response = await updatePurchaseOrderItem(purchaseOrderItem.id, payload);
      } else {
        response = await addPurchaseOrderItem(payload);
      }

      if (response?.errors) {
        // API returned errors (validation)
        setFormErrors(response.errors || {});
        setFeedback({ type: "danger", message: "Erreur: vérifiez les champs." });
      } else {
        // success
        setFeedback({ type: "success", message: response.message || "Opération réussie." });
        // reset local selectors & form
        setSelectedService(null);
        setSelectedEquipment(null);
        setForm(EMPTY_FORM);
        // call parent
        onAdded?.(response.message || "OK");
        // close modal after small delay so user sees feedback
        setTimeout(() => {
          onClose?.();
        }, 400);
      }
    } catch (error) {
      setFeedback({ type: "danger", message: error?.response?.data?.message || error.message || "Erreur inconnue" });
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="modal show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content shadow-lg border-0">
            <div className="modal-header bg-light">
              <h5 className="modal-title">
                {isEditing ? "✏️ Modifier l'article" : "➕ Ajouter un article"}
              </h5>
              <button className="btn-close" onClick={() => { onClose?.(); }}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {feedback.message && (
                  <div className={`alert alert-${feedback.type || "info"}`}>{feedback.message}</div>
                )}

                <div className="row">
                  {/* Type */}
                  <div className="col-md-4 mb-2">
                    <label className="form-label">Type</label>
                    <select
                      name="item_type"
                      value={form.item_type}
                      className={`form-control ${formErrors.item_type ? "is-invalid" : ""}`}
                      onChange={handleChange}
                    >
                      <option value="">Type</option>
                      <option value="Service">Service</option>
                      <option value="Equipment">Equipment</option>
                    </select>
                    {formErrors.item_type && <p className="text-danger">{formErrors.item_type[0]}</p>}
                  </div>

                  {/* Select item depending on type */}
                  {form.item_type === "Service" && (
                    <div className="col-md-8 mb-2">
                      <label className="form-label">Sélectionner un Service</label>
                      <div className="input-group">
                        <input
                          type="text"
                          readOnly
                          className={`form-control ${formErrors.item_id ? "is-invalid" : ""}`}
                          value={selectedService?.name || ""}
                          placeholder="Sélectionner un service"
                        />
                        <button
                          className="btn btn-outline-primary"
                          type="button"
                          onClick={() => setShowSelectServiceModal(true)}
                        >
                          <i className="ik ik-search"></i>
                        </button>
                      </div>
                      {formErrors.item_id && <p className="text-danger">{formErrors.item_id[0]}</p>}
                    </div>
                  )}

                  {form.item_type === "Equipment" && (
                    <div className="col-md-8 mb-2">
                      <label className="form-label">Sélectionner un Équipement</label>
                      <div className="input-group">
                        <input
                          type="text"
                          readOnly
                          className={`form-control ${formErrors.item_id ? "is-invalid" : ""}`}
                          value={selectedEquipment?.name || ""}
                          placeholder="Sélectionner un équipement"
                        />
                        <button
                          className="btn btn-outline-primary"
                          type="button"
                          onClick={() => setShowSelectEquipmentModal(true)}
                        >
                          <i className="ik ik-search"></i>
                        </button>
                      </div>
                      {formErrors.item_id && <p className="text-danger">{formErrors.item_id[0]}</p>}
                    </div>
                  )}
                </div>

                <div className="row">
                  <div className="col-md-8 mb-2">
                    <label className="form-label">Qte</label>
                    <input
                      type="number"
                      name="quantity"
                      className={`form-control ${formErrors.quantity ? "is-invalid" : ""}`}
                      value={form.quantity}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                    {formErrors.quantity && <p className="text-danger">{formErrors.quantity[0]}</p>}
                  </div>

                  <div className="col-md-4 mb-2">
                    <label className="form-label">Prix unitaire</label>
                    <input
                      type="number"
                      name="unit_price"
                      className={`form-control ${formErrors.unit_price ? "is-invalid" : ""}`}
                      value={form.unit_price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                    {formErrors.unit_price && <p className="text-danger">{formErrors.unit_price[0]}</p>}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => onClose?.()}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? (isEditing ? "⏳ Modification..." : "⏳ Ajout...") : (isEditing ? "Modifier" : "Ajouter")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Select Service Modal */}
      <DevisDetailProvider>
        {showSelectServiceModal && (
            <SelectedServiceModal
                show={showSelectServiceModal}
                onClose={() => setShowSelectServiceModal(false)}
                onSelect={(srv) => {
                setSelectedService(srv);
                setForm((prev) => ({ ...prev, item_id: srv.id, item_type: "Service" }));
                setShowSelectServiceModal(false);
                }}
            />
        )}

        {/* Select Equipment Modal */}
        {showSelectEquipmentModal && (
            <SelectedEquipmentModal
                show={showSelectEquipmentModal}
                onClose={() => setShowSelectEquipmentModal(false)}
                onSelect={(eq) => {
                setSelectedEquipment(eq);
                setForm((prev) => ({ ...prev, item_id: eq.id, item_type: "Equipment" }));
                setShowSelectEquipmentModal(false);
                }}
            />
        )}
      </DevisDetailProvider>
    </>
  );
}
