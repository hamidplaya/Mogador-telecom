import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Devis, Route_Api_invoices, Route_Api_Projects } from "../router";
import { useLocation, useParams } from "react-router-dom";
import { get } from "lodash";

const DevisContext = createContext();

export const DevisProvider = ({ children }) => {
  const [devis, setDevis] = useState([]);
  const [projects, setProjects] = useState([]);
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

  /* ---------------- fetch Devis ---------------- */
    const fetchDevis = useCallback(
        async ({
            page = pagination.current_page,
            perPage = pagination.per_page,
            search: newSearch = "",
            expired, // ⬅⬅ جديد
        } = {}) => {
            setLoading(true);
            try {
            let url = `${Route_Api_Devis}?page=${page}&per_page=${perPage}`;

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

            setDevis(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });
            } catch (error) {
            console.error("Erreur lors du chargement des devis:", error);
            } finally {
            setLoading(false);
            }
        },
        [pagination.current_page, pagination.per_page, projectId, clientId]
    );
    /* ---------------- Get latest number ---------------- */
    const getLatestDevisNumber = useCallback(async () => {
        try {
            const res = await axiosClient.get(`${Route_Api_Devis}/latest-number`, {
            headers: { Accept: "application/json" },
            });
            return res.data.number; // مثال: DEV-001
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de devis:", err);
            return "DEV-001"; // fallback
        }
    }, []);


  /* ---------------- ➕ ADD ---------------- */
    const addDevis = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Devis, data, {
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


  const addInvoice = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(Route_Api_invoices, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      //await fetchDevis();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };
  /* ---------------- ✏️ UPDATE ---------------- */
    const updateDevis = useCallback(
    async (id, data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.put(
            `${Route_Api_Devis}/${id}`,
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
    const updateDevisStatus = useCallback(
        async (id, status) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_Devis}/${id}/status`, { status },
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
    const deleteDevis = useCallback(
    async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_Devis}/${id}`, {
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
  const searchDevis = useCallback(
    (term) => fetchDevis({ search: term, page: 1 }),
    [fetchDevis]
  );
  /* ---------------- Get latest number ---------------- */
    const getLatestInvoiceNumber = useCallback(async (type) => {
        try {
            const res = await axiosClient.get(
            `${Route_Api_invoices}/latest-number`,
            {
                params: { type },       // 👈 هكذا نرسله كـ query ?type=HT
                headers: { Accept: "application/json" },
            }
            );
            return res.data.number;
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de facture:", err);
            return "INV-001";
        }
    }, []);
  /* ---------------- 🧾 GET Projects ---------------- */
    const getProjects = useCallback(
        async (client_id = null,term = "", page = 1, perPage = pagination.per_page) => {
            setLoading(true);
            try {
            let url = `${Route_Api_Projects}?page=${page}&per_page=${perPage}`;
            if (term && term.trim() !== "") {
                url += `&search=${encodeURIComponent(term.trim())}`;
            }
            if (client_id) {
                url += `&client_id=${encodeURIComponent(client_id)}`;
            }

            const res = await axiosClient.get(url);
            setProjects(res.data.data || []);
            setPagination({
                current_page: res.data.current_page ?? page,
                last_page: res.data.last_page ?? 1,
                per_page: res.data.per_page ?? perPage,
                total:
                res.data.total ??
                (res.data.data ? res.data.data.length : 0),
            });
            } catch (err) {
            setProjects([]);
            } finally {
            setLoading(false);
            }
        },
        [pagination.per_page]
    );

  return (
    <DevisContext.Provider
      value={{
        devis,
        projects,
        getProjects,
        pagination,
        loading,
        fetchDevis,
        addDevis,
        addInvoice,
        updateDevis,
        deleteDevis,
        searchDevis,
        updateDevisStatus,
        getLatestDevisNumber,
        getLatestInvoiceNumber,
      }}
    >
      {children}
    </DevisContext.Provider>
  );
};

export const useDevis = () => useContext(DevisContext);
