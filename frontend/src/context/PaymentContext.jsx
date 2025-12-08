// PaymentContext.jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_invoices, Route_Api_Payments } from "../router";
import { useLocation, useParams } from "react-router-dom";

const PaymentsContext = createContext();

export const PaymentsProvider = ({ children }) => {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const { invoiceId: invoiceIdFromPath } = useParams();
  const invoiceIdFromQuery = queryParams.get("invoice_id");
  const invoiceId = invoiceIdFromPath || invoiceIdFromQuery;

  const csrfToken = Cookies.get("XSRF-TOKEN");

  /* ---------------- 🛡️ Utility ---------------- */
  const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
  }, []);

  /* ---------------- 💳 GET PAYMENTS ---------------- */
  const fetchPayments = useCallback(
    async ({
      page = pagination.current_page,
      perPage = pagination.per_page,
      search: newSearch = "",
      invoiceId: customInvoiceId,
    } = {}) => {
      setLoading(true);
      try {
        let url = `${Route_Api_Payments}?page=${page}&per_page=${perPage}`;
        if (newSearch) url += `&search=${encodeURIComponent(newSearch)}`;
        if (customInvoiceId || invoiceId)
          url += `&invoice_id=${customInvoiceId || invoiceId}`;

        const res = await axiosClient.get(url);
        setPayments(res.data.data);
        setPagination({
          current_page: res.data.current_page,
          last_page: res.data.last_page,
          per_page: res.data.per_page,
          total: res.data.total,
        });
      } catch (error) {
        console.error("Erreur lors du chargement des paiements:", error);
      } finally {
        setLoading(false);
      }
    },
    [invoiceId, pagination.current_page, pagination.per_page]
  );

  /* ---------------- 🧾 GET INVOICES ---------------- */
  const getInvoices = useCallback(
    async (term = "", page = 1, perPage = pagination.per_page) => {
      setLoading(true);
      try {
        let url = `${Route_Api_invoices}?page=${page}&per_page=${perPage}`;
        if (term && term.trim() !== "") {
          url += `&search=${encodeURIComponent(term.trim())}`;
        }

        const res = await axiosClient.get(url);
        setInvoices(res.data.data || []);
        setPagination({
          current_page: res.data.current_page ?? page,
          last_page: res.data.last_page ?? 1,
          per_page: res.data.per_page ?? perPage,
          total:
            res.data.total ??
            (res.data.data ? res.data.data.length : 0),
        });
      } catch (err) {
        console.error("Erreur getInvoices:", err);
        setInvoices([]);
      } finally {
        setLoading(false);
      }
    },
    [pagination.per_page]
  );

  /* ---------------- ➕ ADD ----------------*/
  const addPayment = useCallback(
    async (data) => {
      try {
        return await withCsrf(async () => {
          const res = await axiosClient.post(Route_Api_Payments, data, {
            headers: {
              Accept: "application/json",
              "X-XSRF-TOKEN": csrfToken,
              "Content-Type": "multipart/form-data",
            },
            withCredentials: true,
          });
          //await fetchPayments();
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
  /*const addPayment = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_Payments, data, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
                "Content-Type": "multipart/form-data",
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
    );*/

  /* ---------------- ✏️ UPDATE ---------------- */
  const updatePayment = useCallback(
    async (id, data) => {
      try {
        return await withCsrf(async () => {
          const res = await axiosClient.put(
            `${Route_Api_Payments}/${id}`,
            data,
            {
              headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
              },
            }
          );
          //await fetchPayments();
          return { message: res.data.message, errors: null };
        });
      } catch (error) {
        if (error.response?.status === 422)
          return { errors: error.response.data.errors };
        throw error;
      }
    },
    [withCsrf, csrfToken/*, fetchPayments*/]
  );

  /* ---------------- ❌ DELETE ---------------- */
  const deletePayment = useCallback(
    async (id) => {
      try {
        return await withCsrf(async () => {
          const res = await axiosClient.delete(`${Route_Api_Payments}/${id}`, {
            headers: {
              Accept: "application/json",
              "X-XSRF-TOKEN": csrfToken,
            },
          });
          //await fetchPayments();
          return { message: res.data.message, errors: null };
        });
      } finally {
        setLoading(false);
      }
    },
    [withCsrf, csrfToken/*, fetchPayments*/]
  );

  /* ---------------- 🔍 SEARCH ---------------- */
  const searchPayments = useCallback(
    (term) => fetchPayments({ search: term, page: 1 }),
    [fetchPayments]
  );

  /* ---------------- 🔁 AUTO FETCH ---------------- */
  /*useEffect(() => {
    fetchPayments();
    getInvoices("");
  }, [fetchPayments, getInvoices]);*/
  /* ---------------- 📸 Upload check Photo ---------------- */
      const uploadCheckPhoto = useCallback(
          async (id, file) => {
              const formData = new FormData();
              formData.append("photo", file);

              try {
              return await withCsrf(async () => {
                  const res = await axiosClient.post(
                  `${Route_Api_Payments}/${id}/check-photo`,
                  formData,
                  {
                      headers: {
                      Accept: "application/json",
                      "X-XSRF-TOKEN": csrfToken,
                      "Content-Type": "multipart/form-data",
                      },
                      withCredentials: true,
                  }
                  );
                  return { message: res.data.message, user: res.data.user, errors: null };
              });
              } catch (error) {
              if (error.response?.status === 422)
                  return { errors: error.response.data.errors };
              throw error;
              }
          },
          [withCsrf, csrfToken]
      );
 /* ---------------- 🔁 Returen ---------------- */
  return (
    <PaymentsContext.Provider
      value={{
        payments,
        invoices,
        pagination,
        loading,
        search,
        setSearch,
        fetchPayments,
        refreshPayments: fetchPayments,
        getInvoices,
        addPayment,
        updatePayment,
        deletePayment,
        searchPayments,
        uploadCheckPhoto,
      }}
    >
      {children}
    </PaymentsContext.Provider>
  );
};

export const usePayments = () => useContext(PaymentsContext);
