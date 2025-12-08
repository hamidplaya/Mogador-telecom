import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_DevisDetails, Route_Api_Equipments, Route_Api_Services } from "../router";
import { useParams } from "react-router-dom";

const DevisDetailContext = createContext();

export const DevisDetailProvider = ({ children }) => {
  const [devisDetails, setDevisDetails] = useState([]);
  const [devis, setDevis] = useState([]);
  const [services, setServices] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const { devisId } = useParams();
  const path = Route_Api_DevisDetails.replace(":devisId", devisId);


  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      return callback();
    }, []);

  /* ---------------- fetch Devis ---------------- */
      const fetchDevisDetails = useCallback(
          async () => {
          setLoading(true);
          try {
              const res = await axiosClient.get(path);
              setDevisDetails(res.data.details);
              setDevis(res.data.devis);
          } catch (error) {
              console.error("Erreur lors du chargement des articles:", error);
          } finally {
              setLoading(false);
          }
          },
          [pagination.current_page, pagination.per_page]
      );


    /* ---------------- ➕ ADD ---------------- */
    const addDevisDetail = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(path, data, {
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
        const updateDevisDetail = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `/api/devisdetails/${id}`,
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
       const deleteDevisDetail = useCallback(
       async (id) => {
           try {
           return await withCsrf(async () => {
               const res = await axiosClient.delete(`/api/devisdetails/${id}`, {
               headers: {
                   Accept: "application/json",
                   "X-XSRF-TOKEN": csrfToken,
               },
               });
               return { message: res.data.message, errors: null };
           });
           } finally {
           setLoading(false);
           }
       },
       [withCsrf, csrfToken]
       );
  /* ---------------- 🧾 GET Services ---------------- */
      const getServices = useCallback(
        async (term = "", page = 1, perPage = pagination.per_page) => {
          setLoading(true);
          try {
            let url = `${Route_Api_Services}?page=${page}&per_page=${perPage}`;
            if (term && term.trim() !== "") {
              url += `&search=${encodeURIComponent(term.trim())}`;
            }

            const res = await axiosClient.get(url);
            setServices(res.data || []);
            setPagination({
              current_page: res.data.current_page ?? page,
              last_page: res.data.last_page ?? 1,
              per_page: res.data.per_page ?? perPage,
              total:
                res.data.total ??
                (res.data.data ? res.data.data.length : 0),
            });
          } catch (err) {
            console.error("Erreur get Services:", err);
            setServices([]);
          } finally {
            setLoading(false);
          }
        },
        [pagination.per_page]
      );
       /* ---------------- 🧾 GET Equipments ---------------- */
      const getEquipments = useCallback(
        async (term = "", page = 1, perPage = pagination.per_page) => {
          setLoading(true);
          try {
            let url = `${Route_Api_Equipments}?page=${page}&per_page=${perPage}`;
            if (term && term.trim() !== "") {
              url += `&search=${encodeURIComponent(term.trim())}`;
            }

            const res = await axiosClient.get(url);
            setEquipments(res.data || []);
            setPagination({
              current_page: res.data.current_page ?? page,
              last_page: res.data.last_page ?? 1,
              per_page: res.data.per_page ?? perPage,
              total:
                res.data.total ??
                (res.data.data ? res.data.data.length : 0),
            });
          } catch (err) {
            console.error("Erreur get Services:", err);
            setEquipments([]);
          } finally {
            setLoading(false);
          }
        },
        [pagination.per_page]
      );
  useEffect(() => {
    fetchDevisDetails();
  }, []);

  return (
    <DevisDetailContext.Provider
      value={{
        devisDetails,
        devis,
        services,
        equipments,
        loading,
        fetchDevisDetails,
        addDevisDetail,
        updateDevisDetail,
        deleteDevisDetail,
        getServices,
        getEquipments,
      }}
    >
      {children}
    </DevisDetailContext.Provider>
  );
};

export const useDevisDetails = () => useContext(DevisDetailContext);
