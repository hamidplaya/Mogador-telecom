//BankAccountContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_BankAccounts } from "../router";

const BankAccountsContext = createContext();

export const BankAccountsProvider = ({ children }) => {
  const [bankAccounts, setBankAccounts] = useState([]);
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


   /* ---------------- fetch BankAccounts ---------------- */

    const fetchBankAccounts = useCallback(
        async ({ page = 1, search = "", perPage = 10 } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_BankAccounts}?page=${page}&per_page=${perPage}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const res = await axiosClient.get(url);

            setBankAccounts(res.data.data);        // بيانات الصفحة
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });

            } catch (error) {
            console.error("Erreur lors du chargement des comptes banquaires:", error);
            } finally {
            setLoading(false);
            }
        },
        []
    );

     /* ---------------- 🔍 SEARCH BankAccounts ---------------- */
    const searchBankAccounts = useCallback(
        (term) => fetchBankAccounts({ search: term}),
        [fetchBankAccounts]
    );

  /* ---------------- ➕ ADD BankAccount---------------- */
    const addBankAccount = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_BankAccounts, data, {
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

  /* ---------------- ✏️ UPDATE BankAccount---------------- */
    const updateBankAccount = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_BankAccounts}/${id}`,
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

  /* ---------------- ❌ DELETE BankAccount---------------- */
    const deleteBankAccount = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_BankAccounts}/${id}`, {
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
    <BankAccountsContext.Provider
      value={{
        bankAccounts,
        fetchBankAccounts,
        addBankAccount,
        updateBankAccount,
        deleteBankAccount,
        searchBankAccounts,
        loading,
        pagination,
      }}
    >
      {children}
    </BankAccountsContext.Provider>
  );
};

export const useBankAccounts = () => useContext(BankAccountsContext);
