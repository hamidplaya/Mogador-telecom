//FuelVoucherModal.jsx
import { useEffect, useState } from "react";
import SelectTechnicianModal from "../projects/tasks/SelectTechnicianModal";
import { validateFuelVoucher } from "../../validators/Validator";
import { TasksProvider } from "../../context/TasksContext";
import SelectVehicleModal from "../projects/tasks/SelectVehicleModal";
import { useFuelVouchers } from "../../context/FuelVouchersContext";

export default function FuelVoucherModal({
    show,
    onClose,
    selectedVoucher = null,
    isEditing = false,
    onAdded,
}) {
    const { addFuelVoucher, updateFuelVoucher,getLatestBVNumber } = useFuelVouchers();

    const initialState = {
        id: null,
        voucher_number: "BV-001",
        technician_id: "",
        vehicle_id: "",
        station_name: "",
        notes: "",
        fuel_type: "Diesel",
        quantity_liters: 0,
        unit_price: 0,
        total_amount: 0,
        voucher_date: new Date().toISOString().slice(0, 10),
    };
    const [form, setForm] = useState(initialState);
    const [formErrors, setFormErrors] = useState({});
    const [feedback, setFeedback] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);

    const [showSelectTechnicianModal, setShowSelectTechnicianModal] = useState(false);
    const [selectedTechnician, setSelectedTechnician] = useState(null);

    const [showSelectVehicleModal, setShowSelectVehicleModal] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);

    // عند فتح الـ modal (useEffect)
    useEffect(() => {
            if (show && !isEditing) {
                const fetchNumber = async () => {
                    try {
                        const voucher_number = await getLatestBVNumber(); // async call
                        setForm(prev => ({ ...prev, voucher_number: voucher_number || "BV-001" }));
                    } catch (err) {
                        console.error(err);
                        setForm(prev => ({ ...prev, voucher_number: "BV-001" }));
                    }
                };
                fetchNumber();
                setFormErrors({});
                setFeedback({ type: "", message: "" });
            }
    }, [show, isEditing, getLatestBVNumber]);
    /* */
    useEffect(() => {
        if (!show) return;

        if (isEditing && selectedVoucher) {
            // 👉 Mode EDIT (تعديل مهمة واحدة)
            setForm({
                id: selectedVoucher.id,
                vehicle_id: selectedVoucher.vehicle_id || "",
                technician_id: selectedVoucher.technician_id || "",
                notes: selectedVoucher.notes || "",
                voucher_number: selectedVoucher.voucher_number || "BV-001",
                station_name: selectedVoucher.station_name || "",
                fuel_type: selectedVoucher.fuel_type || "",
                quantity_liters: selectedVoucher.quantity_liters || 0,
                unit_price: selectedVoucher.unit_price || 0,
                total_amount: selectedVoucher.total_amount || 0,
                voucher_date:
                selectedVoucher.voucher_date?.slice(0, 10) ||
                new Date().toISOString().slice(0, 10),
            });

            setSelectedTechnician(selectedVoucher.technician || null);
            setSelectedVehicle(selectedVoucher.vehicle || null);
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        } else {
            // 👉 Mode ADD (إضافة عدة مهام)
            setForm({ ...initialState });
            setSelectedTechnician(null);
            setSelectedVehicle(null)
            setFeedback({ type: "", message: "" });
            setFormErrors({});
        }
    }, [show, isEditing, selectedVoucher]);

    // --------------------- HANDLE CHANGE ---------------------
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };
    // --------------------- HANDLE CHANGE ---------------------
    /* const handleChange = (e) => {
        const { name, value } = e.target;
        let updated = { ...form, [name]: value };

        const quantity_liters = parseFloat(updated.quantity_liters) || 0;
        const unit_price = parseFloat(updated.unit_price) || 0;
        const total_amount = parseFloat(updated.total_amount) || 0;

        if (name === "total_amount" && quantity_liters > 0) {
            updated.unit_price = (parseFloat(value) / quantity_liters).toFixed(2);
        } else if (name === "unit_price" && quantity_liters > 0) {
            updated.total_amount = (parseFloat(value) * quantity_liters).toFixed(2);
        } else if (name === "quantity_liters") {
        if (unit_price > 0) updated.total_amount = (unit_price * quantity_liters).toFixed(2);
        else if (total_amount > 0 && quantity_liters > 0)
            updated.hourly_rate = (total_amount / quantity_liters).toFixed(2);
        }

        setForm({ ...updated });
    };*/
    // --------------------- SUBMIT (ADD OR UPDATE) ---------------------
      const handleSubmitAll = async (e) => {

        e.preventDefault();
        const validationErrors = validateFuelVoucher(form);
        if (Object.keys(validationErrors).length > 0) {
            setFormErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            let response;
            if (isEditing) {
                response = await updateFuelVoucher(form.id, form);
            } else {
                response = await addFuelVoucher(form);
            }

            if (response.errors) {
                setFeedback({
                    type: "danger",
                    message: response.errors || "Erreur inconnue",
                });
            } else {
                setFeedback({
                    type: "success",
                    message: "Bons de carburant modifiée dans la liste temporaire ✔️",
                });
                onAdded(response.message);
                onClose();
                setForm(initialState);
            }
        } catch (error) {
            setFeedback({
                type: "danger",
                message: error.response?.data?.message || "Erreur inconnue",
            });
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    /* Render Modal */
    return (
    <>
        <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg rounded-4">
                {/* Header */}
                <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">
                    {isEditing ? "✏️ Modifier un Bon de carburant" : "➕ Ajouter un Bon de carburant"}
                </h5>
                <button className="btn-close" onClick={onClose}></button>
                </div>

                <div className="modal-body">
                 {feedback.message && (
                <div className={`alert alert-${feedback.type}`}>
                    {typeof feedback.message === "string"
                    ? feedback.message
                    : Array.isArray(feedback.message)
                    ? feedback.message.join(", ")
                    : Object.values(feedback.message)
                        .flat()
                        .join(", ")}
                </div>
                )}

                {/* FORM */}
                <div className="border rounded p-3 mb-4 bg-light">
                    {/* voucher_number */}
                    <div className="col-md-8 mb-2">
                            <label className="form-label fw-semibold d-flex justify-content-between align-items-center">
                                <span>Numéro :</span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={async () => {
                                        try {
                                        const voucher_number = await getLatestBVNumber();
                                            setForm(prev => ({ ...prev, voucher_number: voucher_number || "BV-001" }));
                                        } catch (err) {
                                            setForm(prev => ({ ...prev, voucher_number: "BV-001" }));
                                        }
                                    }}
                                >
                                    <i className="ik ik-hash me-1"></i> Générer
                                </button>
                            </label>
                        <div className="input-group">
                            <input
                                type="text"
                                name="voucher_number"
                                className={`form-control ${
                                    formErrors.voucher_number ? "is-invalid" : ""
                                }`}
                                value={form.voucher_number}
                                onChange={handleChange}
                            />
                            {formErrors.voucher_number && <p className="text-danger">{formErrors.voucher_number[0]}</p>}
                        </div>
                    </div>
                    {/* Date */}
                    <div className="mb-2">
                        <label className="form-label">Date</label>
                        <input
                            type="date"
                            name="voucher_date"
                            className={`form-control ${
                            formErrors.voucher_date ? "is-invalid" : ""
                            }`}
                            value={form.voucher_date}
                            onChange={handleChange}
                        />
                        {formErrors.voucher_date && (
                            <div className="invalid-feedback">
                            {formErrors.voucher_date}
                            </div>
                        )}
                    </div>
                    {/*fuel_type*/ }
                    <div className="mb-2">
                        <label className="form-label">type de carburant</label>
                        <select
                            value={form.fuel_type}
                            onChange={handleChange}
                            name="fuel_type"
                            placeholder="type de carburant"
                            className={`form-control ${formErrors.fuel_type ? 'is-invalid' : ''}`}
                        >
                            <option value={"Diesel"}>Diesel</option>
                            <option value={"Essence"}>Essence</option>
                            <option value={"Autre"}>Autre</option>
                        </select>
                        {formErrors.fuel_type && <p className="text-danger">{formErrors.fuel_type[0]}</p>}
                    </div>
                    {/* station_name */}
                    <div className="mb-2">
                        <label className="form-label">nom de la station</label>
                        <input
                            type="text"
                            name="station_name"
                            value={form.station_name}
                            onChange={handleChange}
                            className={`form-control ${formErrors.station_name ? 'is-invalid' : ''}`}
                        />
                        {formErrors.station_name && <p className="text-danger">{formErrors.station_name[0]}</p>}
                    </div>
                    {/* Technician */}
                    <div className="mb-2">
                        <label className="form-label">Technicien</label>
                        <div className="input-group">
                            <input
                            type="text"
                            readOnly
                            className={`form-control ${
                                formErrors.technician_id ? "is-invalid" : ""
                            }`}
                            value={selectedTechnician?.name || ""}
                            placeholder="Sélectionner un technicien"
                            />
                            <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => setShowSelectTechnicianModal(true)}
                            >
                            <i className="ik ik-search"></i>
                            </button>
                            {formErrors.technician_id && (
                            <div className="invalid-feedback d-block">
                                {formErrors.technician_id}
                            </div>
                            )}
                        </div>
                    </div>
                    {/* Vehicle */}
                    <div className="mb-2">
                        <label className="form-label">Véhicule</label>
                        <div className="input-group">
                            <input
                            type="text"
                            readOnly
                            className={`form-control ${
                                formErrors.vehicle_id ? "is-invalid" : ""
                            }`}
                            value={selectedVehicle?.name || ""}
                            placeholder="Sélectionner un véhicule"
                            />
                            <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => setShowSelectVehicleModal(true)}
                            >
                            <i className="ik ik-search"></i>
                            </button>
                            {formErrors.vehicle_id && (
                            <div className="invalid-feedback d-block">
                                {formErrors.vehicle_id}
                            </div>
                            )}
                        </div>
                    </div>

                    {/* note */}
                    <div className="mb-2">
                        <label className="form-label">Note</label>
                        <textarea
                            name="notes"
                            className={`form-control ${
                            formErrors.notes ? "is-invalid" : ""
                            }`}
                            value={form.notes}
                            onChange={handleChange}
                        ></textarea>
                        {formErrors.notes && (
                            <div className="invalid-feedback">
                            {formErrors.notes}
                            </div>
                        )}
                    </div>

                    {/* quantity_liters/unit_price/Total */}
                    <div className="row">
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Quantité litres</label>
                            <input
                                type="number"
                                name="quantity_liters"
                                className={`form-control ${
                                    formErrors.quantity_liters ? "is-invalid" : ""
                                }`}
                                value={form.quantity_liters}
                                onChange={handleChange}
                            />
                            {formErrors.quantity_liters && (
                            <div className="invalid-feedback">
                                {formErrors.quantity_liters}
                            </div>
                            )}
                        </div>
                        {/*unit_price */}
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Prix unitaire</label>
                            <input
                                type="number"
                                name="unit_price"
                                className={`form-control ${
                                    formErrors.unit_price ? "is-invalid" : ""
                                }`}
                                value={form.unit_price}
                                onChange={handleChange}
                            />
                            {formErrors.unit_price && (
                            <div className="invalid-feedback">
                                {formErrors.unit_price}
                            </div>
                            )}
                        </div>
                        {/*total_amount */}
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Montant total</label>
                            <input
                                type="number"
                                name="total_amount"
                                className={`form-control ${
                                    formErrors.total_amount ? "is-invalid" : ""
                                }`}
                                value={form.total_amount}
                                onChange={handleChange}
                            />
                            {formErrors.total_amount && (
                            <div className="invalid-feedback">
                                {formErrors.total_amount}
                            </div>
                            )}
                        </div>
                    </div>


                </div>


                </div>

                <div className="modal-footer">
                <button className="btn btn-secondary" onClick={onClose}>
                    Fermer
                </button>
                <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={handleSubmitAll}
                >
                    {loading
                    ? isEditing
                    ? "⏳ Modification..."
                    : "⏳ Ajout..."
                    : isEditing
                    ? "Modifier"
                    : "Ajouter"}
                </button>
                </div>
            </div>
            </div>
        </div>
            <TasksProvider>
                {/* Select Technician Modals */}
                {showSelectTechnicianModal && (

                    <SelectTechnicianModal
                        show={showSelectTechnicianModal}
                        onClose={() => setShowSelectTechnicianModal(false)}
                        onSelect={(tech) => {
                        setSelectedTechnician(tech);
                        setForm((prev) => ({ ...prev, technician_id: tech.id }));
                        setShowSelectTechnicianModal(false);
                        }}
                    />

                )}
                {showSelectVehicleModal && (
                    <SelectVehicleModal
                        show={showSelectVehicleModal}
                        onClose={() => setShowSelectVehicleModal(false)}
                        onSelect={(vc) => {
                        setSelectedVehicle(vc);
                        setForm((prev) => ({ ...prev, vehicle_id: vc.id }));
                        setShowSelectVehicleModal(false);
                        }}
                    />
                )}
            </TasksProvider>
    </>
    );
}
