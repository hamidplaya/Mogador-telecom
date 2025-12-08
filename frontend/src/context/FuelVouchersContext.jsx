//FuelVouchersContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_FuelVouchers } from "../router";

const FuelVouchersContext = createContext();

export const FuelVouchersProvider = ({ children }) => {
  const [fuelVouchers, setFuelVouchers] = useState([]);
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


   /* ---------------- fetch FuelVouchers ---------------- */

    const fetchFuelVouchers = useCallback(
        async ({ page = 1, search = "", perPage = 10 } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_FuelVouchers}?page=${page}&per_page=${perPage}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const res = await axiosClient.get(url);

            setFuelVouchers(res.data.data);        // بيانات الصفحة
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });

            } catch (error) {
            console.error("Erreur lors du chargement des Bons de carburant:", error);
            } finally {
            setLoading(false);
            }
        },
        []
    );

     /* ---------------- 🔍 SEARCH FuelVouchers ---------------- */
    const searchFuelVouchers = useCallback(
        (term) => fetchFuelVouchers({ search: term}),
        [fetchFuelVouchers]
    );

  /* ---------------- ➕ ADD FuelVoucher---------------- */
    const addFuelVoucher = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_FuelVouchers, data, {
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

  /* ---------------- ✏️ UPDATE FuelVoucher---------------- */
    const updateFuelVoucher = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_FuelVouchers}/${id}`,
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

  /* ---------------- ❌ DELETE FuelVoucher---------------- */
    const deleteFuelVoucher = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_FuelVouchers}/${id}`, {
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
    const updateFuelVoucherStatus = useCallback(
        async (id, payload) => {
            // payload can be: { is_finished: true, end_date: '2025-11-25' }
            // or payload can be a boolean (is_finished) for backwards compat
            try {
            return await withCsrf(async () => {
                const body =
                typeof payload === "object"
                    ? payload
                    : { is_finished: !!payload, end_date: null };

                const res = await axiosClient.put(
                `${Route_Api_FuelVouchers}/${id}/status`,
                body,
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
            // return a normalized error object instead of throwing
            return { message: error.message || "Erreur", errors: null };
            }
        },
        [withCsrf, csrfToken]
    );
    /* ---------------- Get latest voucher_number ---------------- */
    const getLatestBVNumber = useCallback(async (type) => {
        try {
            const res = await axiosClient.get(
            `${Route_Api_FuelVouchers}/latest-number`,
            {
                params: { type },       // 👈 هكذا نرسله كـ query ?type=HT
                headers: { Accept: "application/json" },
            }
            );
            return res.data.voucher_number;
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de Bon de carburant:", err);
            return "BV-001";
        }
    }, []);
  /* render */
  return (
    <FuelVouchersContext.Provider
      value={{
        fuelVouchers,
        fetchFuelVouchers,
        addFuelVoucher,
        updateFuelVoucher,
        deleteFuelVoucher,
        searchFuelVouchers,
        updateFuelVoucherStatus,
        loading,
        pagination,
        getLatestBVNumber,
      }}
    >
      {children}
    </FuelVouchersContext.Provider>
  );
};

export const useFuelVouchers = () => useContext(FuelVouchersContext);
