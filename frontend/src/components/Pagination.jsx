//Pagination.jsx
import React from "react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}) {
  // 🧠 Smart Pagination (Google-Style)
  const getPageNumbers = () => {
    const pages = [];
    const total = totalPages;
    const current = currentPage;

    if (total <= 5) {
      // إذا الصفحات قليلة نعرضها كلها
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }

    pages.push(1); // أول صفحة

    // (...) بعد 1
    if (current > 3) pages.push("...");

    // الصفحات حول الصفحة الحالية
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    // (...) قبل آخر صفحة
    if (current < total - 2) pages.push("...");

    pages.push(total); // آخر صفحة

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <ul className="pagination mb-0">

      {/* ← Previous */}
      <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
        <button className="page-link" onClick={() => onPageChange(currentPage - 1)}>
          ←
        </button>
      </li>

      {/* Page buttons */}
      {pageNumbers.map((page, index) => (
        <li
          key={index}
          className={`page-item ${
            currentPage === page ? "active" : ""
          } ${page === "..." ? "disabled" : ""}`}
        >
          <button
            className="page-link"
            onClick={() => page !== "..." && onPageChange(page)}
          >
            {page}
          </button>
        </li>
      ))}

      {/* → Next */}
      <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
        <button className="page-link" onClick={() => onPageChange(currentPage + 1)}>
          →
        </button>
      </li>

    </ul>
  );
}
