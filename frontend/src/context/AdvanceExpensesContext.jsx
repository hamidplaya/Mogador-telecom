//AdvanceExpensesContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_AdvanceExpenses, Route_Api_projectExpense } from "../router";
import { useParams } from "react-router-dom";

const AdvanceExpensesContext = createContext();

export const AdvanceExpensesProvider = ({ children }) => {
  const [advanceExpenses, setAdvanceExpenses] = useState([]);
  const [advance, setAdvance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const { advanceId } = useParams();
  const path = Route_Api_AdvanceExpenses.replace(":advanceId", advanceId);
  const pathExpense = Route_Api_projectExpense;

  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      return callback();
    }, []);

  /* ---------------- fetch AdvanceExpenses ---------------- */
      const fetchAdvanceExpenses = useCallback(
          async () => {
          setLoading(true);
          try {
              const res = await axiosClient.get(path);
              setAdvanceExpenses(res.data.expenses);
              setAdvance(res.data.advance);
          } catch (error) {
              console.error("Erreur lors du chargement des articles:", error);
          } finally {
              setLoading(false);
          }
          },
          [pagination.current_page, pagination.per_page]
      );

   /* ---------------- ❌ DELETE ---------------- */
    const deleteAdvanceExpense = useCallback(
    async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${pathExpense}/${id}`, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            });
            return { message: res.data.message, errors: null };
        });
        } finally {
            setLoading(false);
        }
    },
    [withCsrf, csrfToken]
    );
  useEffect(() => {
    fetchAdvanceExpenses();
  }, []);

  return (
    <AdvanceExpensesContext.Provider
      value={{
        advanceExpenses,
        advance,
        loading,
        fetchAdvanceExpenses,
        deleteAdvanceExpense,
      }}
    >
      {children}
    </AdvanceExpensesContext.Provider>
  );
};

export const useAdvanceExpenses = () => useContext(AdvanceExpensesContext);
