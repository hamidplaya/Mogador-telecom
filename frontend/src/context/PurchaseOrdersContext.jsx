//PurchaseOrdersContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_PurchaseOrder } from "../router";
import { useLocation, useParams } from "react-router-dom";

const PurchaseOrdersContext = createContext();

export const PurchaseOrdersProvider = ({ children }) => {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [freedevis, setFreedevis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  // path param
  const { clientId: clientIdFromPath } = useParams();

  // query params
  const projectId = queryParams.get("project_id");
  const clientIdFromQuery = queryParams.get("client_id");

  // خذ clientId سواء من path أو من query
  const clientId = clientIdFromPath || clientIdFromQuery;


  /* ---------------- 🛡️ Utility ---------------- */
  const csrfToken = Cookies.get("XSRF-TOKEN");

  const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
  }, []);

  /* ---------------- fetch PurchaseOrders ---------------- */
    const fetchPurchaseOrders = useCallback(
        async ({
            page = pagination.current_page,
            perPage = pagination.per_page,
            search: newSearch = "",
            expired, // ⬅⬅ جديد
        } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_PurchaseOrder}?page=${page}&per_page=${perPage}`;

            if (newSearch) {
                url += `&search=${encodeURIComponent(newSearch)}`;
            }

            if (typeof expired !== "undefined" && expired !== null) {
                url += `&expired=${encodeURIComponent(expired)}`;
            }

            if (projectId) {
                url += `&project_id=${projectId}`;
            }

            if (clientId) {
                url += `&client_id=${clientId}`;
            }

            const res = await axiosClient.get(url);

            setPurchaseOrders(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });
            } catch (error) {
            console.error("Erreur lors du chargement des bons de commande:", error);
            } finally {
            setLoading(false);
            }
        },
        [pagination.current_page, pagination.per_page, projectId, clientId]
    );
    /* ---------------- Get latest number ---------------- */
    const getLatestPurchaseOrderNumber = useCallback(async () => {
        try {
            const res = await axiosClient.get(`${Route_Api_PurchaseOrder}/latest-number`, {
            headers: { Accept: "application/json" },
            });
            return res.data.number; // مثال: DEV-001
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de bons de commande:", err);
            return "BC-001"; // fallback
        }
    }, []);


  /* ---------------- ➕ ADD ---------------- */
    const addPurchaseOrder = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_PurchaseOrder, data, {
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
  /* ---------------- ✏️ UPDATE ---------------- */
    const updatePurchaseOrder = useCallback(
    async (id, data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.put(
            `${Route_Api_PurchaseOrder}/${id}`,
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

    /* ---------------- ✏️ UPDATE Status ---------------- */
    const updatePurchaseOrdersStatus = useCallback(
        async (id, status) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_PurchaseOrder}/${id}/status`, { status },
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

  /* ---------------- ❌ DELETE ---------------- */
    const deletePurchaseOrder = useCallback(
    async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_PurchaseOrder}/${id}`, {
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

    /* ---------------- 🔍 SEARCH ---------------- */
  const searchPurchaseOrders = useCallback(
    (term) => fetchPurchaseOrders({ search: term, page: 1 }),
    [fetchPurchaseOrders]
  );

  /* attach Devis */

    const attachDevis = useCallback(
        async (data) => {
            try {
                return await withCsrf(async () => {
                const res = await axiosClient.post(
                    `${Route_Api_PurchaseOrder}/${data.purchase_order_id}/attach-devis`,
                    { devis_id: data.devis_id }, // ← body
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
    /* ---------------- fetch Free Devis ---------------- */

    const getFreeDevis = useCallback(
            async () => {
                setLoading(true);
                try {
                    let url = `${Route_Api_PurchaseOrder}/freedevis`;

                    const res = await axiosClient.get(url);
                    setFreedevis(res.data.free_devis || null);
                } catch (err) {
                    setFreedevis(null);
                } finally {
                    setLoading(false);
                }
            },
            []
    );
    /* داخل PurchaseOrdersProvider */
    const createDevisFromPO = useCallback(
        async (purchase_order_id) => {
            try {
                return await withCsrf(async () => {
                    const res = await axiosClient.post(
                    `${Route_Api_PurchaseOrder}/${purchase_order_id}/create-devis`,
                    {},
                    {
                        headers: {
                        Accept: "application/json",
                        "X-XSRF-TOKEN": csrfToken,
                        },
                        withCredentials: true,
                    }
                    );
                    return { message: res.data.message, data: res.data.devis, errors: null };
                });
            } catch (error) {
                if (error.response?.status === 422) return { errors: error.response.data.errors };
                if (error.response?.data?.message) return { errors: error.response.data.message };
                throw error;
            }
        },
        [withCsrf, csrfToken]
    );
    /* return */
  return (
    <PurchaseOrdersContext.Provider
      value={{
        purchaseOrders,
        pagination,
        loading,
        fetchPurchaseOrders,
        addPurchaseOrder,
        updatePurchaseOrder,
        deletePurchaseOrder,
        searchPurchaseOrders,
        updatePurchaseOrdersStatus,
        getLatestPurchaseOrderNumber,
        attachDevis,
        freedevis,
        getFreeDevis,
        createDevisFromPO,
      }}
    >
      {children}
    </PurchaseOrdersContext.Provider>
  );
};

export const usePurchaseOrders = () => useContext(PurchaseOrdersContext);
