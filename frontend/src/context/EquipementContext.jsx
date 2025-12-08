//EquipementContext.jsx
import { createContext, useCallback, useContext, useState } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Equipments } from "../router";

const EquipementContext = createContext();

export const EquipementProvider = ({ children }) => {
  const [equipements, setEquipements] = useState([]);
  const [loading, setLoading] = useState(false);


  /* ---------------- 🛡️ Utility ---------------- */
          const csrfToken = Cookies.get("XSRF-TOKEN");

          const withCsrf = useCallback(async (callback) => {
          await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
          return callback();
          }, []);

    /* -----------------------------------------------------------
     🔹 Fetch all Equipements (with pagination)
    ----------------------------------------------------------- */

    const fetchEquipements = useCallback(
        async ({
            search: newSearch = "",
        } = {}) => {
            setLoading(true);
            try {
                let url = `${Route_Api_Equipments}`;
                if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                const res = await axiosClient.get(url);
                setEquipements(res.data);

            } catch (error) {
                console.error("Erreur lors du chargement des Equipements:", error);
            } finally {
                setLoading(false);
            }
        },
        []
    );


  /* -----------------------------------------------------------
   🔍 Search services (debounce recommended in UI)
  ----------------------------------------------------------- */
  const searchEquipements = useCallback(
        (term) => fetchEquipements({ search: term}),
        [fetchEquipements]
    );

   /* -----------------------------------------------------------
      ➕ Add new service
     ----------------------------------------------------------- */
    const addEquipement = useCallback(
        async (data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.post(Route_Api_Equipments, data, {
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


  /* -----------------------------------------------------------
     ✏️ Update service
    ----------------------------------------------------------- */
    const updateEquipement = useCallback(
          async (id, data) => {
              try {
              return await withCsrf(async () => {
                  const res = await axiosClient.put(
                  `${Route_Api_Equipments}/${id}`,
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

     /* -----------------------------------------------------------
       🗑️ Soft Delete
    ----------------------------------------------------------- */
    const deleteEquipement = useCallback(
            async (id) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.delete(`${Route_Api_Equipments}/${id}`, {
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
    <EquipementContext.Provider
      value={{
        equipements,
        loading,
        fetchEquipements,
        addEquipement,
        updateEquipement,
        deleteEquipement,
        searchEquipements,
      }}
    >
      {children}
    </EquipementContext.Provider>
  );
};

export const useEquipements = () => useContext(EquipementContext);
