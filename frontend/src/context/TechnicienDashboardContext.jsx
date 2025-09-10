//TechnicienDashboardContext
import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
//import Cookies from "js-cookie";
import { useLocation, useParams } from "react-router-dom";
import { Route_Api_TechnicienStats, Route_Api_TechnicienTasks } from "../router";

const TechnicienDashboardContext = createContext();

export const TechnicienDashboardProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [tchStats, setTchStats] = useState(null);
    const [tchTasks, setTchTasks] = useState(null);
    const [error, setError] = useState(null);

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const { technicienId: technicienIdFromPath } = useParams();
    const technicienIdFromQuery = queryParams.get("technicien_id");
    const technicienId = technicienIdFromPath || technicienIdFromQuery;

    //const csrfToken = Cookies.get("XSRF-TOKEN");
    const getTasks= async () => {
        if (!technicienId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_TechnicienTasks.replace(":technicienId", technicienId);
            const res = await axiosClient.get(url);
            setTchTasks(res.data);
        } catch (err) {
            setError("فشل في جلب ");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    const getStats = async () => {
        if (!technicienId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_TechnicienStats.replace(":technicienId", technicienId);
            const res = await axiosClient.get(url);
            setTchStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTasks();
        getStats();
    }, [technicienId]);

    return (
        <TechnicienDashboardContext.Provider
            value={{
                loading,
                tchTasks,
                tchStats,
                error,
                technicienId,
                refreshTasks: getTasks,
                refreshStats: getStats,
            }}
        >
            {children}
        </TechnicienDashboardContext.Provider>
    );
};

export const useTechnicienDashboard = () => useContext(TechnicienDashboardContext);
