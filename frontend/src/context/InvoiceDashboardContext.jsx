// InvoiceDashboardContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { useLocation, useParams } from "react-router-dom";
import { Route_Api_invoices } from "../router";

const InvoiceDashboardContext = createContext();

export const InvoiceDashboardProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [invStats, setInvStats] = useState(null);
    const [invRelations, setInvRelations] = useState(null);
    const [freedevis, setFreedevis] = useState(null);

    const [error, setError] = useState(null);

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const { invoiceId: invoiceIdFromPath } = useParams();
    const invoiceIdFromQuery = queryParams.get("invoice_id");
    const invoiceId = invoiceIdFromPath || invoiceIdFromQuery;

    /* ---------------- 🛡️ Utility ---------------- */
      const csrfToken = Cookies.get("XSRF-TOKEN");
      const withCsrf = useCallback(async (callback) => {
            await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
            return callback();
      }, []);

    /* ---------------- fetch Invoice Relations ---------------- */
    const getRelations = useCallback(
            async () => {
                if (!invoiceId) return;
                setLoading(true);
                try {
                    let url = `${Route_Api_invoices}/${invoiceId}/relations`;

                    const res = await axiosClient.get(url);
                    setInvRelations(res.data || null);
                } catch (err) {
                    setInvRelations(null);
                } finally {
                    setLoading(false);
                }
            },
            []
    );
    /* ---------------- fetch Free Devis ---------------- */

    const getFreeDevis = useCallback(
            async () => {
                setLoading(true);
                try {
                    let url = `${Route_Api_invoices}/freedevis`;

                    const res = await axiosClient.get(url);
                    setFreedevis(res.data || null);
                } catch (err) {
                    setFreedevis(null);
                } finally {
                    setLoading(false);
                }
            },
            []
    );
    /* attach Devis */

    const attachDevis = useCallback(
        async (data) => {
            try {
            return await withCsrf(async () => {
                let url = Route_Api_invoices+"/"+invoiceId+"/attachDevis";
                if (!invoiceId) {
                    url = Route_Api_invoices+"/"+data.invoiceId+"/attachDevis";
                }
                const res = await axiosClient.post(url, data, {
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

    /* delete Invoice Devis */

    const deleteInvoiceDevis = useCallback(
        async (id) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.delete(`${Route_Api_invoices}/${id}/destroyInoiceDevis`, {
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
    /* ---------------- fetch Invoice Stats ---------------- */

    const getStats = useCallback(
            async () => {
                if (!invoiceId) return;
                setLoading(true);
                try {
                    let url = `${Route_Api_invoices}/${invoiceId}/stats`;

                    const res = await axiosClient.get(url);
                    setInvStats(res.data || null);
                } catch (err) {
                    setInvStats(null);
                } finally {
                    setLoading(false);
                }
            },
            []
    );
    /* RENDER */
    return (
        <InvoiceDashboardContext.Provider
            value={{
                loading,
                invRelations,
                freedevis,
                invStats,
                attachDevis,
                deleteInvoiceDevis,
                error,
                invoiceId,
                refreshRelations: getRelations,
                refreshStats: getStats,
                refreshFreedevis: getFreeDevis,
            }}
        >
            {children}
        </InvoiceDashboardContext.Provider>
    );
};

export const useInvoiceDashboard = () => useContext(InvoiceDashboardContext);
