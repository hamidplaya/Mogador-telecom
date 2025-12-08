//FuelVoucherExpenseModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useFuelVouchersExpenses } from "../../../context/FuelVouchersExpensesContext";

export default function FuelVoucherExpenseModal({
  show,
  onClose,
  mode = "add", // "add" | "edit"
  fuelVoucher,
  initialExpense = null,
  onSaved, // callback(message)
  selectedProject = null, // ممكن تبعث مشروع محدد من SelectProjectsUsedByVehicleModal
}) {
  const {
    addFuelVouchersExpense,
    updateFuelVouchersExpense,
    fetchFuelVouchersExpenses,
  } = useFuelVouchersExpenses();

  const [form, setForm] = useState({
    project_id: "",
    type: "Transport",
    title: "",
    description: "",
    amount: "",
    expense_date: new Date().toISOString().slice(0, 10),
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // مبلغ البون الكلي
  const maxAmount = useMemo(
    () => parseFloat(fuelVoucher?.total_amount || 0),
    [fuelVoucher]
  );

  // مبلغ موزّع سابقاً من الباك
  const alreadyAllocated = useMemo(
    () => parseFloat(fuelVoucher?.allocated_amount || 0),
    [fuelVoucher]
  );

  // في حالة edit كنقصو المبلغ القديم من alreadyAllocated باش نسمح بالتعديل
  const effectiveAllocatedBefore = useMemo(() => {
    if (mode === "edit" && initialExpense?.amount) {
      return alreadyAllocated - parseFloat(initialExpense.amount || 0);
    }
    return alreadyAllocated;
  }, [mode, alreadyAllocated, initialExpense]);

  // مبلغ جديد من الفورم
  const newAmount = useMemo(
    () => parseFloat(form.amount || 0),
    [form.amount]
  );

  const totalAfter = useMemo(
    () => effectiveAllocatedBefore + (isNaN(newAmount) ? 0 : newAmount),
    [effectiveAllocatedBefore, newAmount]
  );

  const remaining = useMemo(
    () => maxAmount - totalAfter,
    [maxAmount, totalAfter]
  );

  const isOver = totalAfter > maxAmount + 0.0001;
  const isFullyAllocated =
    maxAmount > 0 && effectiveAllocatedBefore >= maxAmount - 0.0001;

  // حشو البيانات عند الفتح
  useEffect(() => {
    if (!show) return;

    setError(null);

    if (mode === "edit" && initialExpense) {
      setForm({
        project_id: initialExpense.project_id || "",
        type: initialExpense.type || "Transport",
        title: initialExpense.title || "",
        description: initialExpense.description || "",
        amount: initialExpense.amount || "",
        expense_date: initialExpense.expense_date || new Date().toISOString().slice(0, 10),
      });
    } else {
      // mode add
      setForm({
        project_id: selectedProject?.id || "",
        type: "Transport",
        title:
          "Bons de carburant : " + (fuelVoucher?.vehicle?.name || ""),
        description: "Répartition Bon de carburant",
        amount: "",
        expense_date: new Date().toISOString().slice(0, 10),
      });
    }
  }, [show, mode, initialExpense, selectedProject, fuelVoucher]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setError(null);

    if (!form.project_id) {
      setError("المرجو اختيار مشروع.");
      return;
    }

    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError("المرجو إدخال مبلغ صالح.");
      return;
    }

    if (isOver) {
      setError("مجموع المبالغ (السابق + الحالي) يتجاوز مبلغ البون.");
      return;
    }

    const payload = {
      project_id: form.project_id,
      fuel_voucher_id: fuelVoucher.id,
      type: form.type || "Transport",
      title:
        form.title ||
        "Bons de carburant : " + (fuelVoucher?.vehicle?.name || ""),
      description: form.description || "Répartition Bon de carburant",
      amount: parseFloat(form.amount),
      expense_date: form.expense_date,
    };

    try {
      setLoading(true);

      let result;

      if (mode === "edit" && initialExpense?.id) {
        result = await updateFuelVouchersExpense(initialExpense.id, payload);
      } else {
        // add
        // نستعمل الـ API ديال `items` باش نخلي نفس المنطق
        result = await addFuelVouchersExpense({
          fuel_voucher_id: fuelVoucher.id,
          type: payload.type,
          title: payload.title,
          description: payload.description,
          expense_date: payload.expense_date,
          items: [
            {
              project_id: payload.project_id,
              amount: payload.amount,
            },
          ],
        });
      }

      if (result.errors) {
        const firstError =
          typeof result.errors === "string"
            ? result.errors
            : Object.values(result.errors)[0]?.[0] ||
              "خطأ أثناء حفظ المصروف.";
        setError(firstError);
        return;
      }

      await fetchFuelVouchersExpenses();

      if (onSaved) onSaved(result.message || "تم حفظ المصروف بنجاح.");

      onClose();
    } catch (e) {
      console.error(e);
      setError("وقع خطأ أثناء حفظ المصروف.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              {mode === "edit" ? "✏️ تعديل مصروف البون" : "➕ إضافة مصروف للبون"}
              <br />
              <small className="text-muted">
                البون #{fuelVoucher?.voucher_number} – المبلغ الكلي:{" "}
                <strong>{maxAmount.toFixed(2)} DH</strong>
              </small>
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2">{error}</div>}

            {/* Summary */}
            <div className="d-flex justify-content-end mb-3 small">
              <table className="table table-sm w-auto mb-0">
                <tbody>
                  <tr>
                    <td>مبلغ البون:</td>
                    <td className="text-end">
                      <strong>{maxAmount.toFixed(2)} DH</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>موزّع سابقاً (مع احتساب التعديل):</td>
                    <td className="text-end">
                      <strong>{effectiveAllocatedBefore.toFixed(2)} DH</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>مبلغ هذا المصروف:</td>
                    <td className="text-end">
                      <strong className={isOver ? "text-danger" : "text-success"}>
                        {isNaN(newAmount) ? "0.00" : newAmount.toFixed(2)} DH
                      </strong>
                    </td>
                  </tr>
                  <tr>
                    <td>المتبقي بعد الحفظ:</td>
                    <td className="text-end">
                      <strong
                        className={remaining < 0 ? "text-danger" : "text-primary"}
                      >
                        {isNaN(remaining) ? "0.00" : remaining.toFixed(2)} DH
                      </strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Form */}
            <div className="row g-3">
              {/* Project */}
              <div className="col-md-6">
                <label className="form-label">Projet</label>
                <input
                  type="text"
                  className="form-control"
                  value={
                    selectedProject?.name ||
                    selectedProject?.code ||
                    initialExpense?.project?.name ||
                    ""
                  }
                  readOnly
                />
                <small className="text-muted">
                  المشروع يحدد من شاشة المشاريع التي استعملت السيارة.
                </small>
              </div>

              {/* Type */}
              <div className="col-md-6">
                <label className="form-label">Type</label>
                <select
                  name="type"
                  className="form-select"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="Transport">Transport</option>
                  <option value="Service">Service</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Material">Material</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Title */}
              <div className="col-md-6">
                <label className="form-label">Titre</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="form-control"
                  maxLength={50}
                />
              </div>

              {/* Date */}
              <div className="col-md-6">
                <label className="form-label">Date dépense</label>
                <input
                  type="date"
                  name="expense_date"
                  value={form.expense_date}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              {/* Amount */}
              <div className="col-md-6">
                <label className="form-label">Montant (DH)</label>
                <input
                  type="number"
                  name="amount"
                  step="0.01"
                  min="0"
                  value={form.amount}
                  onChange={handleChange}
                  className="form-control text-end"
                />
              </div>

              {/* Description */}
              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  rows={2}
                  value={form.description}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={onClose}>
              إغلاق
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={loading || isOver || isFullyAllocated}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  جاري الحفظ...
                </>
              ) : mode === "edit" ? (
                "حفظ التعديل"
              ) : (
                "حفظ المصروف"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
