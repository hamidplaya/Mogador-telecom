import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Devis, Route_Api_Projects } from "../router";
import { useLocation, useParams } from "react-router-dom";
//import { useParams } from "react-router-dom";

const ProjectsContext = createContext();

export const ProjectsProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [trashedProjects, setTrashedProjects] = useState([]);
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

  const fetchProjects = async (page = pagination.current_page, perPage = pagination.per_page, filters = {}) => {
    setLoading(true);
    try {
      let url = `${Route_Api_Projects}?page=${page}&per_page=${perPage}`;

      if (filters.client_id) {
        url += `&client_id=${filters.client_id}`;
      }
      if (clientId) {
        url += `&client_id=${clientId}`;
      }
      const res = await axiosClient.get(url);
      setProjects(res.data.data);
      setPagination({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        per_page: res.data.per_page,
        total: res.data.total,
      });
    } finally {
      setLoading(false);
    }
  };

  const searchProjects = async (term, page = 1, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `${Route_Api_Projects}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`
      );
      setProjects(res.data.data);
      setPagination({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        per_page: res.data.per_page,
        total: res.data.total,
      });
    } finally {
      setLoading(false);
    }
  };

  const addProjects = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(Route_Api_Projects, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchProjects(1,1000);
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };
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
  const updateProjects = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${Route_Api_Projects}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjects(1,1000);
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateProjectStatus = async (id, status) => {
        try {
            await axiosClient.get("/sanctum/csrf-cookie");
            const res = await axiosClient.put(`${Route_Api_Projects}/${id}/status`, { status }, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            });
            await fetchProjects(1,1000);
                return { message: res.data.message, errors: null };
        } catch (error) {
            if (error.response?.status === 422) {
                return { errors: error.response.data.errors };
            }
            throw error;
        }
  };

  const deleteProjects = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.delete(`${Route_Api_Projects}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjects(1,1000);
      return { message: res.data.message, errors: null };
    } finally {
      setLoading(false);
    }
  };

  const fetchTrashedProjects = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Projects}/trashed`);
      setTrashedProjects(res.data);
    } finally {
      setLoading(false);
    }
  };

  const restoreProjects = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.post(`${Route_Api_Projects}/${id}/restore`, {}, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await Promise.all([fetchProjects(1,1000), fetchTrashedProjects()]);
    return { message: res.data.message };
  };

  const forceDeleteProjects = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.delete(`${Route_Api_Projects}/${id}/force`, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await fetchTrashedProjects();
    return { message: res.data.message };
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        pagination,
        loading,
        fetchProjects,
        refreshProjects: fetchProjects,
        addProjects,
        updateProjects,
        deleteProjects,
        searchProjects,
        restoreProjects,
        fetchTrashedProjects,
        forceDeleteProjects,
        updateProjectStatus,
        trashedProjects,
        addDevis,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => useContext(ProjectsContext);
