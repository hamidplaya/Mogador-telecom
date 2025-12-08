//ProjectsContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Clients, Route_Api_Devis, Route_Api_Projects } from "../router";
import { useLocation, useParams } from "react-router-dom";

const ProjectsContext = createContext();

export const ProjectsProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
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
  //const projectId = queryParams.get("project_id");
  const clientIdFromQuery = queryParams.get("client_id");

  // خذ clientId سواء من path أو من query
  const clientId = clientIdFromPath || clientIdFromQuery;

  const csrfToken = Cookies.get("XSRF-TOKEN");
   /* ---------------- 🛡️ Utility ---------------- */
    const withCsrf = useCallback(async (callback) => {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      return callback();
    }, []);


  const fetchProjects = useCallback(
      async ({
        page = pagination.current_page,
        perPage = pagination.per_page,
        search: newSearch = "",
      } = {}) => {
        setLoading(true);
        try {
          let url = `${Route_Api_Projects}?page=${page}&per_page=${perPage}`;
          if (newSearch) url += `&search=${encodeURIComponent(newSearch)}`;
          if (clientId)
            url += `&client_id=${clientId}`;

          const res = await axiosClient.get(url);
          setProjects(res.data.data);
          setPagination({
            current_page: res.data.current_page,
            last_page: res.data.last_page,
            per_page: res.data.per_page,
            total: res.data.total,
          });
        } catch (error) {
          console.error("Erreur lors du chargement des projects:", error);
        } finally {
          setLoading(false);
        }
      },
      [pagination.current_page, pagination.per_page]
    );
  /* ---------------- ➕ ADD ---------------- */
    const addProject = useCallback(
      async (data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Projects, data, {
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
  /* add devis */
  const addDevis = async (data) => {
    try {
        await axiosClient.get("/sanctum/csrf-cookie");

        const res = await axiosClient.post(Route_Api_Devis, data, {
            headers: {
            Accept: "application/json",
            "X-XSRF-TOKEN": csrfToken,
            },
            withCredentials: true,
        });
        return { message: res.data.message, errors: null };
    } catch (error) {
        if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
        }
        throw error;
    }
    };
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
  /* ---------------- ✏️ UPDATE ---------------- */
    const updateProject = useCallback(
      async (id, data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.put(
              `${Route_Api_Projects}/${id}`,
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
      [withCsrf, csrfToken/*, fetchPayments*/]
    );

  /* ---------------- ✏️ UPDATE Status ---------------- */
    const updateProjectStatus = useCallback(
      async (id, status) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.put(
              `${Route_Api_Projects}/${id}/status`, { status },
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
      [withCsrf, csrfToken/*, fetchPayments*/]
    );
  /* ---------------- ❌ DELETE ---------------- */
    const deleteProjects = useCallback(
      async (id) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_Projects}/${id}`, {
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
  const searchProjects = useCallback(
    (term) => fetchProjects({ search: term, page: 1 }),
    [fetchProjects]
  );
  /* ---------------- 🧾 GET Clients ---------------- */
    const getClients = useCallback(
      async (term = "", page = 1, perPage = pagination.per_page) => {
        setLoading(true);
        try {
          let url = `${Route_Api_Clients}?page=${page}&per_page=${perPage}`;
          if (term && term.trim() !== "") {
            url += `&search=${encodeURIComponent(term.trim())}`;
          }

          const res = await axiosClient.get(url);
          setClients(res.data || []);
          setPagination({
            current_page: res.data.current_page ?? page,
            last_page: res.data.last_page ?? 1,
            per_page: res.data.per_page ?? perPage,
            total:
              res.data.total ??
              (res.data.data ? res.data.data.length : 0),
          });
        } catch (err) {
          console.error("Erreur get clients:", err);
          setClients([]);
        } finally {
          setLoading(false);
        }
      },
      [pagination.per_page]
    );

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        pagination,
        loading,
        clients,
        fetchProjects,
        refreshProjects: fetchProjects,
        addProject,
        updateProject,
        deleteProjects,
        searchProjects,
        getClients,
        updateProjectStatus,
        addDevis,
        getLatestDevisNumber,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => useContext(ProjectsContext);
