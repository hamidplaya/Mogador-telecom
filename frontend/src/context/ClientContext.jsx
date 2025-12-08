import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Clients } from "../router";

const ClientContext = createContext();

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);


  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
    }, []);


   /* ---------------- fetch Devis ---------------- */
    const fetchClients = useCallback(
            async ({
                search: newSearch = "",
            } = {}) => {
            setLoading(true);
            try {
                let url = `${Route_Api_Clients}`;
                if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                const res = await axiosClient.get(url);
                setClients(res.data);

            } catch (error) {
                console.error("Erreur lors du chargement des clients:", error);
            } finally {
                setLoading(false);
            }
            },
            []
        );

     /* ---------------- 🔍 SEARCH ---------------- */
    const searchClients = useCallback(
        (term) => fetchClients({ search: term}),
        [fetchClients]
    );

    /* ---------------- 🔍 Import Clients ---------------- */
    const importClients = useCallback(
        async (formData) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.post(`${Route_Api_Clients}/import`, formData, {
                headers: {
                    Accept: "application/json",
                    "Content-Type": "multipart/form-data",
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
  /* ---------------- ➕ ADD ---------------- */
    const addClient = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Clients, data, {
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
    const updateClient = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_Clients}/${id}`,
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

  /* ---------------- ❌ DELETE ---------------- */
    const deleteClient = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_Clients}/${id}`, {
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

  return (
    <ClientContext.Provider
      value={{
        clients,
        loading,
        fetchClients,
        addClient,
        updateClient,
        deleteClient,
        importClients,
        searchClients,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = () => useContext(ClientContext);
