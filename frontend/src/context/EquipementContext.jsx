import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Equipments } from "../router";

const EquipementContext = createContext();

export const EquipementProvider = ({ children }) => {
  const [equipements, setEquipements] = useState([]);
  const [trashedequipements, setTrashedequipements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const csrfToken = Cookies.get("XSRF-TOKEN");

  const fetchEquipements = async (page = pagination.current_page, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Equipments}?page=${page}&per_page=${perPage}`);
      setEquipements(res.data.data);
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

  const searchEquipements = async (term, page = 1, perPage = pagination.per_page) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `${Route_Api_Equipments}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`
      );
      setEquipements(res.data.data);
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

  const addEquipement = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(Route_Api_Equipments, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchEquipements();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateEquipement = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${Route_Api_Equipments}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchEquipements();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const deleteEquipement = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      await axiosClient.delete(`${Route_Api_Equipments}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchEquipements();
    } finally {
      setLoading(false);
    }
  };

  const fetchTrashedEquipements = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`${Route_Api_Equipments}/trashed`);
      setTrashedequipements(res.data);
    } finally {
      setLoading(false);
    }
  };

  const restoreEquipement = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.post(`${Route_Api_Equipments}/${id}/restore`, {}, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await Promise.all([fetchEquipements(), fetchTrashedEquipements()]);
    return { message: res.data.message };
  };

  const forceDeleteEquipement = async (id) => {
    await axiosClient.get("/sanctum/csrf-cookie");
    const res = await axiosClient.delete(`${Route_Api_Equipments}/${id}/force`, {
      headers: {
        Accept: "application/json",
        "X-XSRF-TOKEN": csrfToken,
      },
    });
    await fetchTrashedEquipements();
    return { message: res.data.message };
  };

  useEffect(() => {
    fetchEquipements();
  }, []);

  return (
    <EquipementContext.Provider
      value={{
        equipements,
        pagination,
        loading,
        fetchEquipements,
        addEquipement,
        updateEquipement,
        deleteEquipement,
        searchEquipements,
        restoreEquipement,
        fetchTrashedEquipements,
        forceDeleteEquipement,
        trashedequipements,
      }}
    >
      {children}
    </EquipementContext.Provider>
  );
};

export const useEquipements = () => useContext(EquipementContext);
