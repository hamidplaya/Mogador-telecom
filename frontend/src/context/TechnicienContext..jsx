import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from 'js-cookie';
import { Route_Api_Techniciens } from "../router";

const TechnicienContext = createContext();

export const TechnicienProvider = ({ children }) => {
  const [techniciens, setTechniciens] = useState([]);
  const [loading, setLoading] = useState(false);


  /* ---------------- 🛡️ Utility ---------------- */
      const csrfToken = Cookies.get("XSRF-TOKEN");

      const withCsrf = useCallback(async (callback) => {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      return callback();
      }, []);

   /* ---------------- fetch Devis ---------------- */
    const fetchTechniciens = useCallback(
            async ({
                search: newSearch = "",
            } = {}) => {
            setLoading(true);
            try {
                let url = `${Route_Api_Techniciens}`;
                if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                const res = await axiosClient.get(url);
                setTechniciens(res.data);

            } catch (error) {
                console.error("Erreur lors du chargement des techniciEns:", error);
            } finally {
                setLoading(false);
            }
            },
            []
        );

    /* ---------------- 🔍 SEARCH ---------------- */
    const searchTechniciens = useCallback(
        (term) => fetchTechniciens({ search: term}),
        [fetchTechniciens]
    );

  /* ---------------- ❌ DELETE ---------------- */
      const deleteTechnicien = useCallback(
          async (id) => {
          try {
          return await withCsrf(async () => {
              const res = await axiosClient.delete(`${Route_Api_Techniciens}/${id}`, {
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
  /* ---------------- ➕ ADD ---------------- */
      const addTechnicien = useCallback(
      async (data) => {
          try {
          return await withCsrf(async () => {
              const res = await axiosClient.post(Route_Api_Techniciens, data, {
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
    const updateTechnicien = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_Techniciens}/${id}`,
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

  return (
    <TechnicienContext.Provider
      value={{
        techniciens,
        loading,
        fetchTechniciens,
        addTechnicien,
        updateTechnicien,
        deleteTechnicien,
        searchTechniciens,
      }}
    >
      {children}
    </TechnicienContext.Provider>
  );
};

// hook للاستخدام بسهولة
export const useTechniciens = () => useContext(TechnicienContext);
