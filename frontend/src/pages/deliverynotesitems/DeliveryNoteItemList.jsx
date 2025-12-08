//DeliveryNoteItemList.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { NumberToFrenchWords } from "../../api/NumberToFrenchWords";
import { FormatNumberFR } from "../../api/FormatNumberFR";
import { exportBCPdf } from "../../print/exportBCPdf";
import { useDeliveryNotesItems } from "../../context/DeliveryNotesItemsContext";
import DeliveryNoteAddItemModal from "./DeliveryNoteAddItemModal";

export default function DeliveryNoteItemList({selectedDeliveryNote}) {
  const { deliveryNotesItems, fetchDeliveryNotesItems, deleteDeliveryNotesItem, deliveryNote, loading } = useDeliveryNotesItems();
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [showDeliveryNoteModalItem, setShowDeliveryNoteModalItem] = useState(false);
  const [messages, setMessages] = useState({ success: null, error: null });
  const [editingDeliveryNoteItem, setEditingDeliveryNoteItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [displayMode, setDisplayMode] = useState("ttc"); // "ht" or "ttc"

  /** ---------- ✅ Edit item ---------- */
  const handleEditClick = useCallback((item) => {
    setEditingDeliveryNoteItem(item);
    setIsEditing(true);
    setShowDeliveryNoteModalItem(true);
  }, []);

  /** ---------- ✅ Close modal ---------- */
  const closeDeliveryNoteItemAddModal = useCallback(() => {
    setEditingDeliveryNoteItem(null);
    setIsEditing(false);
    setShowDeliveryNoteModalItem(false);
  }, []);

  /** ---------- 🗑️ Delete handling ---------- */
  const handleTrashClick = useCallback((id) => {
    setDeleteModal({ show: true, id });
  }, []);

  const confirmDelete = useCallback(async () => {
    const { message, errors } = await deleteDeliveryNotesItem(deleteModal.id);
    if (errors) throw new Error(errors);
    if (message){
        fetchDeliveryNotesItems();
        setMessages({ success: message, error: null });
    }
    setDeleteModal({ show: false, id: null });
    setTimeout(() => setMessages({ success: null, error: null }), 2500);
  }, [deleteModal.id, deleteDeliveryNotesItem]);

  const cancelDelete = useCallback(() => {
    setDeleteModal({ show: false, id: null });
  }, []);

  /** ---------- 🧾 PDF ---------- */
  const handleDownloadPdf = useCallback(() => {
    if (!deliveryNotesItems?.length) return;
    const columns = ["Désignation", "Qt", "Prix Unitaire", "Prix Total"];
    let rows = [];
    if (displayMode === "ht") {
        rows = deliveryNotesItems.map((t) => {
            const unit_ttc = t.unit_price * (1 + deliveryNote.tva_rate||0 / 100);
            const total_ttc = t.total_price * (1 + deliveryNote.tva_rate||0 / 100);

            return [
                t.item?.name || "—",
                t.quantity,
                unit_ttc,
                total_ttc,
            ];
        });
    } else {
        // HT (بدون TVA)
        rows = deliveryNotesItems.map((t) => [
            t.item?.name || "—",
            t.quantity,
            t.unit_price,
            t.total,
        ]);
    }

    exportBCPdf("Détail du Bon de livraison", columns, rows, {
      number: deliveryNote.number,
      date: deliveryNote.date,
      clientNumber: deliveryNote.project?.client?.name || "—",
      clientId: deliveryNote.project?.client?.id || "—",
      totals: {
        ht: deliveryNote.total_ht,
        tva: deliveryNote.total_ttc - deliveryNote.total_ht,
        ttc: deliveryNote.total_ttc,
      },
      amountWords: NumberToFrenchWords(deliveryNote.total_ttc),
      displayMode: displayMode,
    });
  }, [deliveryNote, deliveryNotesItems,displayMode]);


  /** ---------- 🧮 Totals ---------- */
  const totals = useMemo(() => ({
    ht: FormatNumberFR(deliveryNote?.total_ht || 0),
    tva: FormatNumberFR((deliveryNote?.total_ttc || 0) - (deliveryNote?.total_ht || 0)),
    ttc: FormatNumberFR(deliveryNote?.total_ttc || 0),
  }), [deliveryNote]);

  /** ---------- Pagination ---------- */
    // --- أعلى المكوّن: إضافة useState
    const [page, setPage] = useState(1);
    // اجعل itemsPerPage state قابل للتغيير
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // حساب إجمالي الصفحات بناءً على itemsPerPage
    const totalPages = Math.max(1, Math.ceil((deliveryNotesItems?.length || 0) / itemsPerPage));

    // paginatedDetails يعتمد على page و itemsPerPage و deliveryNotesItems
    const paginatedDetails = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return (deliveryNotesItems || []).slice(start, start + itemsPerPage);
    }, [page, itemsPerPage, deliveryNotesItems]);

    // إذا تغير totalPages (مثلاً بعد حذف أو تغيير itemsPerPage) تأكد أن page لا تتجاوز الحد
    useEffect(() => {
    if (page > totalPages) {
        setPage(totalPages);
    }
    }, [totalPages, page]);

// --------- selected selectedDeliveryNote ---------
    useEffect(() => {
        if (deliveryNote && selectedDeliveryNote) {
            selectedDeliveryNote(deliveryNote);
        }
    }, [deliveryNote, selectedDeliveryNote]);
  /** ---------- render ---------- */
  return <>
    {/* 🔹 afficher les widgets seulement si des factures existent
                                {deliveryNotesItems.length > 0 && <DeliveryNotesItemsWidgets deliveryNotesItems={deliveryNotesItems} />}*/}
    <div className="card shadow-sm border-0 rounded-4">
      {/* ---------- Header ---------- */}
      <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="fw-bold mb-0 text-primary">🧾 Détail du Bon de livraison</h5>
        <div className="d-flex gap-2">
          <button onClick={() => setShowDeliveryNoteModalItem(true)} className="btn btn-outline-primary btn-sm">
            <i className="ik ik-plus"></i> Ajouter un Article
          </button>
          {/* 🟦 خيارات الطباعة */}
            <div className="d-flex align-items-center gap-2">
                {/* 🔹 خيارات الطباعة */}
                <select
                    className="form-select form-select-sm"
                    style={{ width: "180px" }}
                    value={displayMode}
                    onChange={(e) => setDisplayMode(e.target.value)}
                >
                    <option value="ttc">TTC فقط</option>
                    <option value="ht">HT فقط (بدون TVA)</option>
                </select>
            </div>
          <button onClick={handleDownloadPdf} className="btn btn-primary btn-sm">
            <i className="ik ik-printer me-1"></i> Imprimer
          </button>
        </div>
      </div>

      {/* ---------- Body ---------- */}
      <div className="card-body">
        {/* ✅ Messages */}
        {messages.error && (
          <div className="alert alert-danger alert-dismissible fade show small">
            {messages.error}
            <button type="button" className="btn-close" onClick={() => setMessages({ ...messages, error: null })}></button>
          </div>
        )}
        {messages.success && (
          <div className="alert alert-success small mb-3">{messages.success}</div>
        )}

        {/* ---------- Table ---------- */}
        <div className="table-responsive border rounded-3">
        <table className="table table-hover mb-0 align-middle">
            <thead className="bg-light text-secondary">
            <tr>
                <th>#</th>
                <th>Désignation</th>
                <th>Qt</th>
                <th>PU</th>
                <th>Total</th>
                <th>Action</th>
            </tr>
            </thead>
            <tbody>
            {loading ? (
                <tr>
                <td colSpan="6" className="text-center py-4">
                    <div className="spinner-border text-primary" />
                </td>
                </tr>
            ) : paginatedDetails.length ? (
                paginatedDetails.map((c, i) => (
                <tr key={c.id || i}>
                    <td>{(page - 1) * itemsPerPage + i + 1}</td>
                    <td>{c.item?.name || "—"}</td>
                    <td>{c.quantity}</td>
                    <td>{FormatNumberFR(c.unit_price)} DH</td>
                    <td>{FormatNumberFR(c.total)} DH</td>
                    <td>
                    <button
                        className="btn btn-sm text-success me-2"
                        onClick={() => handleEditClick(c)}
                        title="Modifier"
                    >
                        <i className="ik ik-edit"></i>
                    </button>
                    <button
                        className="btn btn-sm text-danger"
                        onClick={() => handleTrashClick(c.id)}
                        title="Supprimer"
                    >
                        <i className="ik ik-trash-2"></i>
                    </button>
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                    Aucun article trouvé
                </td>
                </tr>
            )}
            </tbody>
        </table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-3 mt-3 flex-wrap">
            <span className="text-muted small">
                Page <strong>{page}</strong> sur <strong>{totalPages}</strong> — {deliveryNotesItems.length} articles
            </span>

            <div className="d-flex align-items-center gap-2">
                <label htmlFor="perPage" className="fw-semibold mb-0">Afficher :</label>
                <select
                    id="perPage"
                    className="form-select form-select-sm"
                    style={{ width: "100px" }}
                    value={itemsPerPage}
                    onChange={(e) => {
                        const v = Number(e.target.value) || 1;
                        setItemsPerPage(v);
                        setPage(1); // reset to first page to avoid out-of-range
                    }}
                >
                {[2, 5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>{size}</option>
                ))}
                </select>
            </div>

            <button
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
            >
                ←
            </button>
            <span className="fw-bold">{page} / {totalPages}</span>
            <button
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
            >
                →
            </button>
            </div>
        )}
        </div>

        {/* ---------- Totals ---------- */}
        <div className="mt-3 d-flex justify-content-end">
          <table className="table table-sm w-auto text-end">
            <tbody>
              <tr><td><strong>Total HT:</strong></td><td>{totals.ht} DH</td></tr>
              <tr><td><strong>TVA:</strong></td><td>{totals.tva} DH</td></tr>
              <tr><td><strong>Net à Payer:</strong></td><td>{totals.ttc} DH</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------- Delete Modal ---------- */}
      {deleteModal.show && (
        <ConfirmModal
          title="Confirmation"
          message="Êtes-vous sûr de vouloir supprimer cet article ?"
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}

      {/* ---------- Add/Edit Modal ----------*/}
      {showDeliveryNoteModalItem && (
        <DeliveryNoteAddItemModal
            show={showDeliveryNoteModalItem}
            onClose={closeDeliveryNoteItemAddModal}
            deliveryNoteItem={editingDeliveryNoteItem}
            isEditing={isEditing}
            onAdded={(message) => {
                fetchDeliveryNotesItems();
                setMessages({ success: message, error: null });
                closeDeliveryNoteItemAddModal();
                setTimeout(() => setMessages({ success: null, error: null }), 3000);
            }}
        />
      )}
    </div>
    {/* 🌈 Custom Styles */}
      <style jsx="true">{`
        .table-hover tbody tr:hover {
          background-color: #f8f9fa;
        }
        .badge {
          font-size: 0.8rem;
        }
      `}</style>
  </>
}

/* ✅ Generic confirmation modal */
function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <div className="modal fade show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0">
          <div className="modal-header bg-light">
            <h5 className="modal-title text-danger">
              <i className="ik ik-alert-triangle me-2"></i> {title}
            </h5>
            <button type="button" className="btn-close" onClick={onCancel}></button>
          </div>
          <div className="modal-body">{message}</div>
          <div className="modal-footer">
            <button onClick={onConfirm} className="btn btn-danger">
              <i className="ik ik-trash me-1"></i> Supprimer
            </button>
            <button onClick={onCancel} className="btn btn-secondary">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  );
}
