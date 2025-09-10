import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Devis } from "../router";
import { useLocation, useParams } from "react-router-dom";

const DevisContext = createContext();

export const DevisProvider = ({ children }) => {
  const [devis, setDevis] = useState([]);
  const [trashedDevis, setTrashedDevis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  /*const projectId = queryParams.get("project_id");
  const clientId = queryParams.get("client_id");*/

  // path param
  const { clientId: clientIdFromPath } = useParams();

  // query params
  const projectId = queryParams.get("project_id");
  const clientIdFromQuery = queryParams.get("client_id");

  // خذ clientId سواء من path أو من query
  const clientId = clientIdFromPath || clientIdFromQuery;

  const csrfToken = Cookies.get("XSRF-TOKEN");

  const fetchDevis = async (page = pagination.current_page, perPage = pagination.per_page, filters = {}) => {
    setLoading(true);
    try {

      let url = `${Route_Api_Devis}?page=${page}&per_page=${perPage}`;
      if (projectId) {
        url += `&project_id=${projectId}`;
      }
      if (filters.client_id) {
        url += `&client_id=${filters.client_id}`;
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
    } finally {
      setLoading(false);
    }
  };

  const searchDevis = async (term, page = 1, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `${Route_Api_Devis}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`
      );
      setDevis(res.data.data);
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

  const addDevis = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(Route_Api_Devis, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchDevis();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateDevis = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${Route_Api_Devis}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchDevis();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateDevisStatus = async (id, status) => {
        try {
            await axiosClient.get("/sanctum/csrf-cookie");
            const res = await axiosClient.put(`${Route_Api_Devis}/${id}/status`, { status }, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            });
            await fetchDevis();
            return { message: res.data.message, errors: null };
        } catch (error) {
            if (error.response?.status === 422) {
                return { errors: error.response.data.errors };
            }
            throw error;
        }
  };

  const deleteDevis = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.delete(`${Route_Api_Devis}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchDevis();
      return { message: res.data.message, errors: null };
    } finally {
      setLoading(false);
    }
  };

  const fetchTrashedDevis = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Devis}/trashed`);
      setTrashedDevis(res.data);
    } finally {
      setLoading(false);
    }
  };

  const restoreDevis = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.post(`${Route_Api_Devis}/${id}/restore`, {}, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await Promise.all([fetchDevis(), fetchTrashedDevis()]);
    return { message: res.data.message };
  };

  const forceDeleteDevis = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.delete(`${Route_Api_Devis}/${id}/force`, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await fetchTrashedDevis();
    return { message: res.data.message };
  };

  useEffect(() => {
    fetchDevis();
  }, []);

  return (
    <DevisContext.Provider
      value={{
        devis,
        pagination,
        loading,
        fetchDevis,
        refreshDevis: fetchDevis,
        addDevis,
        updateDevis,
        deleteDevis,
        searchDevis,
        restoreDevis,
        fetchTrashedDevis,
        forceDeleteDevis,
        updateDevisStatus,
        trashedDevis,
      }}
    >
      {children}
    </DevisContext.Provider>
  );
};

export const useDevis = () => useContext(DevisContext);
