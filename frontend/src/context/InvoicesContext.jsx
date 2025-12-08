//InvoicesContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_invoices } from "../router";
import { useLocation, useParams } from "react-router-dom";

const InvoicesContext = createContext();

export const InvoicesProvider = ({ children }) => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  // path param
  const { clientId: clientIdFromPath } = useParams();

  // query params
  const projectId = queryParams.get("project_id");
  const clientIdFromQuery = queryParams.get("client_id");

  // خذ clientId سواء من path أو من query
  const clientId = clientIdFromPath || clientIdFromQuery;

  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      return callback();
    }, []);

    /* ---------------- fetch Invoices ---------------- */

  const fetchInvoices = useCallback(
          async ({
              page = pagination.current_page, perPage = pagination.per_page,search: newSearch = "", filters = {}
          } = {}) => {
              setLoading(true);
              try {
                let url = `${Route_Api_invoices}?page=${page}&per_page=${perPage}`;
                if (newSearch) {
                    url += `&search=${encodeURIComponent(newSearch)}`;
                }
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

              setInvoices(res.data.data);
              setPagination({
                  current_page: res.data.current_page,
                  last_page: res.data.last_page,
                  per_page: res.data.per_page,
                  total: res.data.total,
              });
              } catch (error) {
                console.error("Erreur lors du chargement des devis:", error);
              } finally {
                setLoading(false);
              }
          },
          [pagination.current_page, pagination.per_page, projectId, clientId,]
  );
  /* search Invoices */
  const searchInvoices = useCallback(
    (term) => fetchInvoices({ search: term, page: 1 }),
    [fetchInvoices]
  );



  /* add Invoice */

  const addInvoice = useCallback(
        async (data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.post(Route_Api_invoices, data, {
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

  const updateInvoice = useCallback(
      async (id, data) => {
          try {
          return await withCsrf(async () => {
              const res = await axiosClient.put(
              `${Route_Api_invoices}/${id}`,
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


/* ---------------- ✏️ UPDATE Status ---------------- */
    const updateInvoiceStatus = useCallback(
        async (id, status) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_invoices}/${id}/status`, { status },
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

    const updateInvoiceDate = useCallback(
        async (id, date) => {
        try {
            return await withCsrf(async () => {
            const res = await axiosClient.put(
                `${Route_Api_invoices}/${id}/date`, { date },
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

  const deleteInvoice = useCallback(
      async (id) => {
          try {
          return await withCsrf(async () => {
              const res = await axiosClient.delete(`${Route_Api_invoices}/${id}`, {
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
   /* ---------------- Get latest number ---------------- */
    const getLatestInvoiceNumber = useCallback(async (type) => {
        try {
            const res = await axiosClient.get(
            `${Route_Api_invoices}/latest-number`,
            {
                params: { type },       // 👈 هكذا نرسله كـ query ?type=HT
                headers: { Accept: "application/json" },
            }
            );
            return res.data.number;
        } catch (err) {
            console.error("Erreur lors de la génération du numéro de facture:", err);
            return "INV-001";
        }
    }, []);

  /* detach Devis */
  const detachDevis = async (id) => {
        setLoading(true);
        try {
            await axiosClient.get("/sanctum/csrf-cookie");
            const res = await axiosClient.delete(Route_Api_invoices+`/${id}/destroyInoiceDevis`, {
                headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
                },
            });
            await fetchInvoices();
            return { message: res.data.message, errors: null };
        } catch (error) {
            if (error.response?.status === 422) {
                return { errors: error.response.data.errors };
            }
            throw error;
        }
        finally {
            setLoading(false);
        }
  };


/* return context provider */
  return (
    <InvoicesContext.Provider
      value={{
        invoices,
        pagination,
        loading,
        fetchInvoices,
        refreshInvoices: fetchInvoices,
        addInvoice,
        updateInvoice,
        updateInvoiceDate,
        deleteInvoice,
        searchInvoices,
        updateInvoiceStatus,
        detachDevis,
        getLatestInvoiceNumber,
      }}
    >
      {children}
    </InvoicesContext.Provider>
  );
};

export const useInvoices = () => useContext(InvoicesContext);
