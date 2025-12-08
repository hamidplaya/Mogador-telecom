//VehicleDashboardContext
import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import { useLocation, useParams } from "react-router-dom";
import { Route_Api_projectTaskVehicle, Route_Api_VehicleStats, Route_Api_VehicleTasks } from "../router";
import Cookies from "js-cookie";


const VehicleDashboardContext = createContext();

const csrfToken = Cookies.get("XSRF-TOKEN");

export const VehicleDashboardProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [vehStats, setVehStats] = useState(null);
    const [vehTasks, setVehTasks] = useState(null);
    const [error, setError] = useState(null);

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const { vehicleId: vehicleIdFromPath } = useParams();
    const vehicleIdFromQuery = queryParams.get("vehicle_id");
    const vehicleId = vehicleIdFromPath || vehicleIdFromQuery;

    const getTasks= async () => {
        if (!vehicleId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_VehicleTasks.replace(":vehicleId", vehicleId);
            const res = await axiosClient.get(url);
            setVehTasks(res.data);
        } catch (err) {
            setError("فشل في جلب ");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    const getStats = async () => {
        if (!vehicleId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_VehicleStats.replace(":vehicleId", vehicleId);
            const res = await axiosClient.get(url);
            setVehStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    /* delete Project Task Vehicle */
    const deleteProjectTaskVehicle = async (id) => {
        setLoading(true);
        try {
          await axiosClient.get("/sanctum/csrf-cookie");
          const res = await axiosClient.delete(`${Route_Api_projectTaskVehicle}/${id}`, {
            headers: {
              Accept: "application/json",
              "X-XSRF-TOKEN": csrfToken,
            },
          });
          await getStats();
          return { message: res.data.message, errors: null };
        } catch (error) {
          return { errors: error.response.data.errors };
        }
        finally {
          setLoading(false);
        }
      };
    useEffect(() => {
        getTasks();
        getStats();
    }, [vehicleId]);

    return (
        <VehicleDashboardContext.Provider
            value={{
                loading,
                vehTasks,
                vehStats,
                error,
                vehicleId,
                deleteProjectTaskVehicle,
                refreshTasks: getTasks,
                refreshStats: getStats,
            }}
        >
            {children}
        </VehicleDashboardContext.Provider>
    );
};

export const useVehicleDashboard = () => useContext(VehicleDashboardContext);
