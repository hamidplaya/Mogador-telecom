import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Vehicles } from "../router";

const VehicleContext = createContext();

export const VehicleProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------------- 🛡️ Utility ---------------- */
            const csrfToken = Cookies.get("XSRF-TOKEN");

            const withCsrf = useCallback(async (callback) => {
            await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
            return callback();
            }, []);

      /* -----------------------------------------------------------
       🔹 Fetch all Vehicles (with pagination)
      ----------------------------------------------------------- */

      const fetchVehicles = useCallback(
          async ({
              search: newSearch = "",
          } = {}) => {
              setLoading(true);
              try {
                  let url = `${Route_Api_Vehicles}`;
                  if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                  const res = await axiosClient.get(url);
                  setVehicles(res.data);

              } catch (error) {
                  console.error("Erreur lors du chargement des Vehicles:", error);
              } finally {
                  setLoading(false);
              }
          },
          []
      );


    /* -----------------------------------------------------------
     🔍 Search Vehicles (debounce recommended in UI)
    ----------------------------------------------------------- */
    const searchVehicles = useCallback(
          (term) => fetchVehicles({ search: term}),
          [fetchVehicles]
      );

     /* -----------------------------------------------------------
        ➕ Add new Vehicles
       ----------------------------------------------------------- */
      const addVehicle = useCallback(
          async (data) => {
              try {
              return await withCsrf(async () => {
                  const res = await axiosClient.post(Route_Api_Vehicles, data, {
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
       ✏️ Update Vehicles
      ----------------------------------------------------------- */
      const updateVehicle = useCallback(
            async (id, data) => {
                try {
                return await withCsrf(async () => {
                    const res = await axiosClient.put(
                    `${Route_Api_Vehicles}/${id}`,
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
      const deleteVehicle = useCallback(
              async (id) => {
              try {
              return await withCsrf(async () => {
                  const res = await axiosClient.delete(`${Route_Api_Vehicles}/${id}`, {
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
    <VehicleContext.Provider
      value={{
        vehicles,
        loading,
        fetchVehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        searchVehicles,
      }}
    >
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicles = () => useContext(VehicleContext);
