import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Services } from "../router";

const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [trashedservices, setTrashedservices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const csrfToken = Cookies.get("XSRF-TOKEN");

  const fetchServices = async (page = pagination.current_page, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Services}?page=${page}&per_page=${perPage}`);
      setServices(res.data.data);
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

  const searchServices = async (term, page = 1, perPage = pagination.per_page) => {
   /**/ setLoading(true);
    try {
      const res = await axiosClient.get(
        `${Route_Api_Services}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`
      );
      setServices(res.data.data);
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

  const addService = async (data) => {
    /**/try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(Route_Api_Services, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchServices();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateService = async (id, data) => {
    /**/try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${Route_Api_Services}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchServices();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const deleteService = async (id) => {
    /**/setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      await axiosClient.delete(`${Route_Api_Services}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchServices();
    } finally {
      setLoading(false);
    }
  };

  const fetchTrashedServices = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Services}/trashed`);
      setTrashedservices(res.data);
    } finally {
      setLoading(false);
    }
  };

  const restoreService = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.post(`${Route_Api_Services}/${id}/restore`, {}, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await Promise.all([fetchServices(), fetchTrashedServices()]);
    return { message: res.data.message };
  };

  const forceDeleteService = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.delete(`${Route_Api_Services}/${id}/force`, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await fetchTrashedServices();
    return { message: res.data.message };
  };

  useEffect(() => {
    fetchServices();
  }, []);

  return (
    <ServiceContext.Provider
      value={{
        services,
        pagination,
        loading,
        fetchServices,
        addService,
        updateService,
        deleteService,
        searchServices,
        restoreService,
        fetchTrashedServices,
        forceDeleteService,
        trashedservices,
      }}
    >
      {children}
    </ServiceContext.Provider>
  );
};

export const useServices = () => useContext(ServiceContext);
