//DeliveryNotesContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_DeliveryNotes } from "../router";
import { useLocation, useParams } from "react-router-dom";

const DeliveryNotesContext = createContext();

export const DeliveryNotesProvider = ({ children }) => {
  const [deliveryNotes, setDeliveryNotes] = useState([]);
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

  /* ---------------- fetch DeliveryNotes ---------------- */
    const fetchDeliveryNotes = useCallback(
        async ({
            page = pagination.current_page,
            perPage = pagination.per_page,
            search: newSearch = "",
            expired, // ⬅⬅ جديد
        } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_DeliveryNotes}?page=${page}&per_page=${perPage}`;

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

            setDeliveryNotes(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });
            } catch (error) {
            console.error("Erreur lors du chargement des bons de livraison:", error);
            } finally {
            setLoading(false);
            }
        },
        [pagination.current_page, pagination.per_page, projectId, clientId]
    );
    /* ---------------- Get latest number ---------------- */
    const getLatestDeliveryNoteNumber = useCallback(async () => {
        try {
            const res = await axiosClient.get(`${Route_Api_DeliveryNotes}/latest-number`, {
            headers: { Accept: "application/json" },
            });
            return res.data.number; // مثال: DEV-001
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de bons de livraison:", err);
            return "Bl-001"; // fallback
        }
    }, []);


  /* ---------------- ➕ ADD ---------------- */
    const addDeliveryNote = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_DeliveryNotes, data, {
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
    const updateDeliveryNote = useCallback(
    async (id, data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.put(
            `${Route_Api_DeliveryNotes}/${id}`,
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
    const updateDeliveryNoteStatus = useCallback(
        async (id, status) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_DeliveryNotes}/${id}/status`, { status },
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
    const deleteDeliveryNote = useCallback(
    async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_DeliveryNotes}/${id}`, {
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
  const searchDeliveryNotes = useCallback(
    (term) => fetchDeliveryNotes({ search: term, page: 1 }),
    [fetchDeliveryNotes]
  );



  return (
    <DeliveryNotesContext.Provider
      value={{
        deliveryNotes,
        pagination,
        loading,
        fetchDeliveryNotes,
        addDeliveryNote,
        updateDeliveryNote,
        deleteDeliveryNote,
        searchDeliveryNotes,
        updateDeliveryNoteStatus,
        getLatestDeliveryNoteNumber,
      }}
    >
      {children}
    </DeliveryNotesContext.Provider>
  );
};

export const useDeliveryNotes = () => useContext(DeliveryNotesContext);
