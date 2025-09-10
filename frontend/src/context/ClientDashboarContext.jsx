/*ClientDashboardContext.jsx*/
import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { useLocation, useParams } from "react-router-dom";
import { Route_Api_ClientStats } from "../router";

const ClientDashboardContext = createContext();

export const ClientDashboardProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [cltStats, setCltStats] = useState(null);
    const [error, setError] = useState(null);

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const { clientId: clientIdFromPath } = useParams();
    const clientIdFromQuery = queryParams.get("client_id");
    const clientId = clientIdFromPath || clientIdFromQuery;

    const csrfToken = Cookies.get("XSRF-TOKEN");

    const getStats = async () => {
        if (!clientId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_ClientStats.replace(":clientId", clientId);
            const res = await axiosClient.get(url);
            setCltStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getStats();
    }, [clientId]);

    return (
        <ClientDashboardContext.Provider
            value={{
                loading,
                cltStats,
                error,
                clientId,
                refreshStats: getStats,
            }}
        >
            {children}
        </ClientDashboardContext.Provider>
    );
};

export const useClientDashboard = () => useContext(ClientDashboardContext);
