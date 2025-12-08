//DashboardContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Dashboard } from "../router";

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [dashStats, setDashStats] = useState(null);
    const [prjStats, setPrjStats] = useState(null);
    const [devStats, setDevStats] = useState(null);
    const [invStats, setInvStats] = useState(null);
    const [prjLists, setPrjLists] = useState(null);
    // chart data
    const [projectChart, setProjectChart] = useState(null);
    const [monthlyStats, setMonthlyStats] = useState(null);
    const [error, setError] = useState(null);

    //const csrfToken = Cookies.get("XSRF-TOKEN");

    const getStats = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard;
            const res = await axiosClient.get(url);
            setDashStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    const getProjectsStats = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/projectStates";
            const res = await axiosClient.get(url);
            setPrjStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getDevisStats = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/devisStates";
            const res = await axiosClient.get(url);
            setDevStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getInvoiceStats = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/invoiceStates";
            const res = await axiosClient.get(url);
            setInvStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getProjectLists = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/projectLists";
            const res = await axiosClient.get(url);
            setPrjLists(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getProjectChart = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/project-chart";
            const res = await axiosClient.get(url);
            setProjectChart(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getMonthlyStats = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_Dashboard+"/monthly-stats";
            const res = await axiosClient.get(url);
            setMonthlyStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getStats();
        getProjectsStats();
        getDevisStats();
        getInvoiceStats();
        getProjectLists();
        getProjectChart();
        getMonthlyStats();
    }, []);

    return (
        <DashboardContext.Provider
            value={{
                loading,
                dashStats,
                prjStats,
                devStats,
                invStats,
                prjLists,
                projectChart,
                monthlyStats,
                error,
            }}
        >
            {children}
        </DashboardContext.Provider>
    );
};

export const useDashboard = () => useContext(DashboardContext);
