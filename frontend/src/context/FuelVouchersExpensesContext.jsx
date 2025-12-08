//FuelVouchersExpensesContext.jsx
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_FuelVoucherProjectExpense, Route_Api_FuelVouchers } from "../router";
import { useParams } from "react-router-dom";

const FuelVouchersExpensesContext = createContext();

export const FuelVouchersExpensesProvider = ({ children }) => {
  const [fuelVouchersExpenses, setFuelVouchersExpenses] = useState([]);
  const [fuelVoucher, setFuelVoucher] = useState([]);
  const [projectsUsed, setProjectsUsed] = useState([]);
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

    //fuelvoucher
    const { fuelvoucherId } = useParams();
    const path = Route_Api_FuelVoucherProjectExpense.replace(":fuelvoucherId", fuelvoucherId);
    const pathFuelVoucherProjectExpense = Route_Api_FuelVoucherProjectExpense;

   /* ---------------- fetch FuelVouchersExpenses ---------------- */

    /*const fetchFuelVouchersExpenses = useCallback(
        async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get(path);
            setFuelVouchersExpenses(res.data.expenses);
            setFuelVoucher(res.data.fuelVoucher);
        } catch (error) {
            console.error("Erreur lors du chargement des articles:", error);
        } finally {
            setLoading(false);
        }
        },
        [pagination.current_page, pagination.per_page]
    );*/
    const fetchFuelVouchersExpenses = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get(path);
            setFuelVouchersExpenses(res.data.expenses || []);
            setFuelVoucher(res.data.fuelVoucher || null);
        } catch (error) {
            console.error("Erreur lors du chargement des articles:", error);
        } finally {
            setLoading(false);
        }
    }, [path]);

     /* ---------------- 🔍 SEARCH FuelVouchersExpenses ---------------- */
    const searchFuelVouchersExpenses = useCallback(
        (term) => fetchFuelVouchersExpenses({ search: term}),
        [fetchFuelVouchersExpenses]
    );

  /* ---------------- ➕ ADD FuelVouchersExpenses---------------- */
    const addFuelVouchersExpense = useCallback(
        async (data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.post(
                "/api/fuelvoucherprojectexpense",
                data,
                {
                    headers: {
                    Accept: "application/json",
                    "X-XSRF-TOKEN": csrfToken,
                    },
                    withCredentials: true,
                }
                );
                return { message: res.data.message, errors: null };
            });
            } catch (error) {
            if (error.response?.status === 422)
                return { errors: error.response.data.errors || error.response.data.message };
            throw error;
            }
        },
        [withCsrf, csrfToken]
    );

  /* ---------------- ✏️ UPDATE FuelVouchersExpenses---------------- */
    const updateFuelVouchersExpense = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `/api/fuelvoucherprojectexpense/${id}`,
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

  /* ---------------- ❌ DELETE FuelVouchersExpenses---------------- */
    const deleteFuelVouchersExpense = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`/api/fuelvoucherprojectexpense/${id}`, {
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
    // ... عندك ديجا fetchFuelVouchersExpenses إلخ

    const fetchProjectsUsedByVehicle = useCallback(async () => {
        if (!fuelVoucher?.vehicle_id || !fuelVoucher?.voucher_date) {
            setProjectsUsed([]);
            return;
        }

        const params = {
            vehicle_id: fuelVoucher.vehicle_id,
            startDate: fuelVoucher.voucher_date,
            endDate: fuelVoucher.end_date || fuelVoucher.voucher_date,
        };

        try {
            setLoading(true);
            const { data } = await axiosClient.get(
            `/api/fuelvoucherprojectexpense/projectsUsed`,
            { params }
            );
            setProjectsUsed(data.projects || []);
        } catch (error) {
            console.error("Error fetching projects used", error);
            setProjectsUsed([]);
        } finally {
            setLoading(false);
        }
    }, [fuelVoucher]);
    /* useeffect */
    useEffect(() => {
        fetchFuelVouchersExpenses();
    }, []);
  /* render */
  return (
    <FuelVouchersExpensesContext.Provider
      value={{
        fuelVouchersExpenses,
        fuelVoucher,
        fetchFuelVouchersExpenses,
        addFuelVouchersExpense,
        updateFuelVouchersExpense,
        deleteFuelVouchersExpense,
        searchFuelVouchersExpenses,
        fetchProjectsUsedByVehicle,
        projectsUsed,
        loading,
        pagination,
      }}
    >
      {children}
    </FuelVouchersExpensesContext.Provider>
  );
};

export const useFuelVouchersExpenses = () => useContext(FuelVouchersExpensesContext);
