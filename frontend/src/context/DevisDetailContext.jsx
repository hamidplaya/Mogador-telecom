import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_DevisDetails } from "../router";
import { useParams } from "react-router-dom";

const DevisDetailContext = createContext();

export const DevisDetailProvider = ({ children }) => {
  const [devisDetails, setDevisDetails] = useState([]);
  const [devis, setDevis] = useState([]);
  const [trashedDevisDetails, setTrashedDevisDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  /*const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });*/

  const csrfToken = Cookies.get("XSRF-TOKEN");
  const { devisId } = useParams();
  const path = Route_Api_DevisDetails.replace(":devisId", devisId);

  const fetchDevisDetails = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${path}`);
      setDevisDetails(res.data.details);
      setDevis(res.data.devis);
      /*setPagination({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        per_page: res.data.per_page,
        total: res.data.total,
      });*/
    } finally {
      setLoading(false);
    }
  };

  /*const searchClients = async (term, page = 1, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `${Route_Api_Clients}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`
      );
      setClients(res.data.data);
      setPagination({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        per_page: res.data.per_page,
        total: res.data.total,
      });
    } finally {
      setLoading(false);
    }
  };*/

  const addDevisDetail = async (data) => {
    /**/try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(path, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchDevisDetails();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateDevisDetail = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`/api/devisdetails/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchDevisDetails();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  /**/const deleteDevisDetail = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      await axiosClient.delete(`/api/devisdetails/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchDevisDetails();
    } catch (error) {
      console.log("error",error);
    }
    finally {
      setLoading(false);
    }
  };

  /*const fetchTrashedClients = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Clients}/trashed`);
      setTrashedclients(res.data);
    } finally {
      setLoading(false);
    }
  };*/

  /*const restoreClient = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.post(`${Route_Api_Clients}/${id}/restore`, {}, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await Promise.all([fetchClients(), fetchTrashedClients()]);
    return { message: res.data.message };
  };*/

  /*const forceDeleteClient = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.delete(`${Route_Api_Clients}/${id}/force`, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await fetchTrashedClients();
    return { message: res.data.message };
  };*/

  useEffect(() => {
    fetchDevisDetails();
  }, []);

  return (
    <DevisDetailContext.Provider
      value={{
        devisDetails,
        devis,
        loading,
        fetchDevisDetails,
        addDevisDetail,
        updateDevisDetail,
        deleteDevisDetail,
        /*searchClients,
        restoreClient,
        fetchTrashedClients,
        forceDeleteClient,
        trashedclients,*/
      }}
    >
      {children}
    </DevisDetailContext.Provider>
  );
};

export const useDevisDetails = () => useContext(DevisDetailContext);
