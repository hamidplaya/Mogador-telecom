//AdvancesContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Advances } from "../router";

const AdvancesContext = createContext();

export const AdvancesProvider = ({ children }) => {
  const [advances, setAdvances] = useState([]);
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


   /* ---------------- fetch Advances ---------------- */

    const fetchAdvances = useCallback(
        async ({ page = 1, search = "", perPage = 10 } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_Advances}?page=${page}&per_page=${perPage}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const res = await axiosClient.get(url);

            setAdvances(res.data.data);        // بيانات الصفحة
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });

            } catch (error) {
            console.error("Erreur lors du chargement des Advances:", error);
            } finally {
            setLoading(false);
            }
        },
        []
    );

     /* ---------------- 🔍 SEARCH Advances ---------------- */
    const searchAdvances = useCallback(
        (term) => fetchAdvances({ search: term}),
        [fetchAdvances]
    );

  /* ---------------- ➕ ADD Advance---------------- */
    const addAdvance = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Advances, data, {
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

  /* ---------------- ✏️ UPDATE Advance---------------- */
    const updateAdvance = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_Advances}/${id}`,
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

  /* ---------------- ❌ DELETE Advance---------------- */
    const deleteAdvance = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_Advances}/${id}`, {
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
    /* ---------------- ✏️ UPDATE Status ---------------- */
    const updateAdvanceStatus = useCallback(
        async (id, status) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_Advances}/${id}/status`, { status },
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
  /* render */
  return (
    <AdvancesContext.Provider
      value={{
        advances,
        fetchAdvances,
        addAdvance,
        updateAdvance,
        deleteAdvance,
        searchAdvances,
        updateAdvanceStatus,
        loading,
        pagination,
      }}
    >
      {children}
    </AdvancesContext.Provider>
  );
};

export const useAdvances = () => useContext(AdvancesContext);
