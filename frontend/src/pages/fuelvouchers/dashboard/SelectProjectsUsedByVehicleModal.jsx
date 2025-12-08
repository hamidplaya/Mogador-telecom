//SelectProjectsUsedByVehicleModal.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useFuelVouchersExpenses } from "../../../context/FuelVouchersExpensesContext";

export default function SelectProjectsUsedByVehicleModal({
  show,
  onClose,
  fuelVoucher,
}) {
  const {
    fetchProjectsUsedByVehicle,
    loading,
    projectsUsed,
    addFuelVouchersExpense,
    fetchFuelVouchersExpenses,
  } = useFuelVouchersExpenses();

  const [allocations, setAllocations] = useState({}); // { [projectId]: amount }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!show) return null;

  // جلب المشاريع عند فتح المودال
  useEffect(() => {
    if (show) {
      fetchProjectsUsedByVehicle();
      setAllocations({});
      setError(null);
      setSuccess(null);
    }
  }, [show, fetchProjectsUsedByVehicle]);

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

  // مبلغ جديد داخل المودال الحالي
  const totalAllocatedNew = useMemo(() => {
    return Object.values(allocations).reduce(
      (sum, v) => sum + (parseFloat(v) || 0),
      0
    );
  }, [allocations]);

  // المجموع بعد الإضافة
  const totalAfter = useMemo(
    () => alreadyAllocated + totalAllocatedNew,
    [alreadyAllocated, totalAllocatedNew]
  );

  // المتبقي بعد إضافة الحالية
  const remaining = useMemo(
    () => maxAmount - totalAfter,
    [maxAmount, totalAfter]
  );

  const isOver = totalAfter > maxAmount + 0.0001;
  const isFullyAllocated =
    maxAmount > 0 && alreadyAllocated >= maxAmount - 0.0001;

  const handleAmountChange = (projectId, value) => {
    if (value === "") {
      setAllocations((prev) => {
        const copy = { ...prev };
        delete copy[projectId];
        return copy;
      });
      return;
    }

    const num = Number(value);
    if (isNaN(num) || num < 0) return;

    setAllocations((prev) => ({
      ...prev,
      [projectId]: value,
    }));
  };

  const handleSave = async () => {
    setError(null);
    setSuccess(null);

    if (isFullyAllocated) {
      setError("هذا البون تم توزيع مبلغه بالكامل. لا يمكن إضافة توزيع جديد.");
      return;
    }

    if (totalAllocatedNew <= 0) {
      setError("المرجو إدخال مبالغ للمشاريع.");
      return;
    }

    if (isOver) {
      setError("مجموع المبالغ (السابق + الحالي) يتجاوز مبلغ البون.");
      return;
    }

    const items = Object.entries(allocations)
      .filter(([_, amount]) => parseFloat(amount) > 0)
      .map(([projectId, amount]) => ({
        project_id: Number(projectId),
        amount: parseFloat(amount),
      }));

    if (items.length === 0) {
      setError("المرجو إدخال مبالغ صحيحة للمشاريع.");
      return;
    }

    const payload = {
      fuel_voucher_id: fuelVoucher.id,
      mode: "allocated_amount",
      type: "Transport",
      title: "Bons de carburant : " + (fuelVoucher?.vehicle?.name || ""),
      description: "Répartition Bon de carburant",
      expense_date: new Date().toISOString().slice(0, 10),
      items,
    };

    try {
      setSaving(true);
      const { message, errors } = await addFuelVouchersExpense(payload);
      if (errors) {
        const firstError =
          typeof errors === "string"
            ? errors
            : Object.values(errors)[0]?.[0] || "خطأ في حفظ التوزيع.";
        setError(firstError);
        return;
      }

      setSuccess(message || "تم حفظ توزيع بون الوقود بنجاح.");
      await fetchFuelVouchersExpenses(); // تحديث لائحة المصاريف + fuelVoucher

      // اختيارياً: إغلاق المودال مباشرة بعد النجاح
      // onClose();
    } catch (e) {
      console.error(e);
      setError("وقع خطأ أثناء حفظ التوزيع.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              🚗 توزيع مبلغ بون الوقود على المشاريع
              <br />
              <small className="text-muted">
                السيارة:{" "}
                <span className="text-primary">
                  {fuelVoucher?.vehicle?.name || ""}
                </span>{" "}
                – البون #{fuelVoucher?.voucher_number} – المبلغ الكلي:{" "}
                <strong>{maxAmount.toFixed(2)} DH</strong>
              </small>
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {/* رسائل */}
            {error && <div className="alert alert-danger py-2">{error}</div>}
            {success && (
              <div className="alert alert-success py-2">{success}</div>
            )}

            {isFullyAllocated && (
              <div className="alert alert-info py-2">
                هذا البون تم توزيع مبلغه بالكامل
                <br />
                إذا أردت تعديل التوزيع، يرجى تعديل أو حذف المصاريف من جدول
                المصاريف أسفل.
              </div>
            )}

            {loading ? (
              <div className="text-center py-3">
                <div className="spinner-border text-primary" />
              </div>
            ) : projectsUsed.length === 0 ? (
              <div className="alert alert-info mb-0">
                لا يوجد أي مشروع مسجّل استعمل هذه السيارة خلال فترة هذا البون.
              </div>
            ) : (
              <>
                {/* Summary */}
                <div className="d-flex justify-content-end mb-2 small">
                  <table className="table table-sm w-auto mb-0">
                    <tbody>
                      <tr>
                        <td>المبلغ الكلي للبون:</td>
                        <td className="text-end">
                          <strong>{maxAmount.toFixed(2)} DH</strong>
                        </td>
                      </tr>
                      <tr>
                        <td>موزّع سابقاً:</td>
                        <td className="text-end">
                          <strong>{alreadyAllocated.toFixed(2)} DH</strong>
                        </td>
                      </tr>
                      <tr>
                        <td>إجمالي الموزّع في هذه النافذة:</td>
                        <td className="text-end">
                          <strong
                            className={isOver ? "text-danger" : "text-success"}
                          >
                            {totalAllocatedNew.toFixed(2)} DH
                          </strong>
                        </td>
                      </tr>
                      <tr>
                        <td>المتبقي بعد هذا التوزيع:</td>
                        <td className="text-end">
                          <strong
                            className={
                              remaining < 0 ? "text-danger" : "text-primary"
                            }
                          >
                            {remaining.toFixed(2)} DH
                          </strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Table */}
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>#</th>
                        <th>Projet</th>
                        <th>Client</th>
                        <th>Véhicule</th>
                        <th>Nb utilisations véhicule</th>
                        <th className="text-end">Montant (DH)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectsUsed.map((p, index) => (
                        <tr key={p.id}>
                          <td>{index + 1}</td>
                          <td>{p.name || p.code}</td>
                          <td>{p.client?.name || p.client || "-"}</td>
                          <td>{p.vehicle?.name || "-"}</td>
                          <td className="text-center">
                            {p.uses_count ?? 0}
                          </td>
                          <td className="text-end" style={{ maxWidth: 140 }}>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              className="form-control form-control-sm text-end"
                              value={allocations[p.id] ?? ""}
                              onChange={(e) =>
                                handleAmountChange(p.id, e.target.value)
                              }
                              disabled={isFullyAllocated}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={onClose}>
              إغلاق
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || loading || isOver || isFullyAllocated}
            >
              {saving ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  جاري الحفظ...
                </>
              ) : isFullyAllocated ? (
                "البون مكتمل التوزيع"
              ) : (
                "حفظ التوزيع"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
