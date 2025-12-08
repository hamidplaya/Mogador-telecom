import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Services } from "../router";

const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------------- 🛡️ Utility ---------------- */
        const csrfToken = Cookies.get("XSRF-TOKEN");

        const withCsrf = useCallback(async (callback) => {
        await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
        return callback();
        }, []);

  /* -----------------------------------------------------------
   🔹 Fetch all services (with pagination)
  ----------------------------------------------------------- */

    const fetchServices = useCallback(
              async ({
                  search: newSearch = "",
              } = {}) => {
              setLoading(true);
              try {
                  let url = `${Route_Api_Services}`;
                  if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                  const res = await axiosClient.get(url);
                  setServices(res.data);

              } catch (error) {
                  console.error("Erreur lors du chargement des Services:", error);
              } finally {
                  setLoading(false);
              }
              },
              []
    );

  /* -----------------------------------------------------------
   🔍 Search services (debounce recommended in UI)
  ----------------------------------------------------------- */
  const searchServices = useCallback(
        (term) => fetchServices({ search: term}),
        [fetchServices]
    );


  /* -----------------------------------------------------------
   ➕ Add new service
  ----------------------------------------------------------- */
  const addService = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Services, data, {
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
  const updateService = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_Services}/${id}`,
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
  const deleteService = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_Services}/${id}`, {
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
  /* -----------------------------------------------------------
   📦 Context value
  ----------------------------------------------------------- */
  return (
    <ServiceContext.Provider
      value={{
        services,
        loading,
        fetchServices,
        searchServices,
        addService,
        updateService,
        deleteService,
      }}
    >
      {children}
    </ServiceContext.Provider>
  );
};

export const useServices = () => useContext(ServiceContext);
