//TransactionContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_BankTransactions } from "../router";

const TransactionsContext = createContext();

export const TransactionsProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    });
  const [loading, setLoading] = useState(false);


  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
    }, []);


   /* ---------------- fetch Transactions ---------------- */

    const fetchTransactions = useCallback(
        async ({ page = 1, search = "", perPage = 10 } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_BankTransactions}?page=${page}&per_page=${perPage}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const res = await axiosClient.get(url);

            setTransactions(res.data.data);        // بيانات الصفحة
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });

            } catch (error) {
            console.error("Erreur lors du chargement des Transactions:", error);
            } finally {
            setLoading(false);
            }
        },
        []
    );

     /* ---------------- 🔍 SEARCH Transactions ---------------- */
    const searchTransactions = useCallback(
        (term) => fetchTransactions({ search: term}),
        [fetchTransactions]
    );

  /* ---------------- ➕ ADD Transaction---------------- */
    const addTransaction = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_BankTransactions, data, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            withCredentials: true,
            });
            return { message: res.data.message, errors: null };
        });
        } catch (error) {
        if (error.response?.status === 422)
            return { errors: error.response.data.errors };
        throw error;
        }
    },
    [withCsrf, csrfToken]
    );

  /* ---------------- ✏️ UPDATE Transaction---------------- */
    const updateTransaction = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_BankTransactions}/${id}`,
                data,
                {
                    headers: {
                    Accept: "application/json",
                    "X-XSRF-TOKEN": csrfToken,
                    },
                }
                );
                return { message: res.data.message, errors: null };
            });
            } catch (error) {
            if (error.response?.status === 422)
                return { errors: error.response.data.errors };
            throw error;
            }
        },
        [withCsrf, csrfToken]
    );

  /* ---------------- ❌ DELETE Transaction---------------- */
    const deleteTransaction = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_BankTransactions}/${id}`, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            });
            return { message: res.data.message, error: null };
        });
        } catch (err) {
        const message =
            err.response?.data?.message ||
            "Erreur inconnue lors de la suppression.";
            return { message, error: true };
        } finally {
        setLoading(false);
        }
    },
    [withCsrf, csrfToken]
    );

  /* render */
  return (
    <TransactionsContext.Provider
      value={{
        transactions,
        fetchTransactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        searchTransactions,
        loading,
        pagination,
      }}
    >
      {children}
    </TransactionsContext.Provider>
  );
};

export const useTransactions = () => useContext(TransactionsContext);
