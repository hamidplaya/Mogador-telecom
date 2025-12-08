//TechnicienDashboardContext
import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { axiosClient } from "../api/axios";
import { useLocation, useParams } from "react-router-dom";
import { Route_Api_TechnicienStats, Route_Api_TechnicienTasks } from "../router";

const TechnicienDashboardContext = createContext();

export const TechnicienDashboardProvider = ({ children }) => {
  const [state, setState] = useState({
    loading: false,
    tchStats: null,
    tchTasks: null,
    error: null,
  });

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const { technicienId: technicienIdFromPath } = useParams();
  const technicienId = technicienIdFromPath || queryParams.get("technicien_id");

  /** ✅ Helper لتوحيد setState */
  const updateState = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  /** ✅ دالة عامة لجلب البيانات */
  const fetchData = useCallback(async (type) => {
    if (!technicienId) return;
    updateState({ loading: true, error: null });

    try {
      const route =
        type === "tasks"
          ? Route_Api_TechnicienTasks.replace(":technicienId", technicienId)
          : Route_Api_TechnicienStats.replace(":technicienId", technicienId);

      const res = await axiosClient.get(route);
      updateState({
        [type === "tasks" ? "tchTasks" : "tchStats"]: res.data,
        error: null,
      });
    } catch (err) {
      console.error(err);
      updateState({
        error:
          type === "tasks"
            ? "فشل في جلب المهام"
            : "فشل في جلب الإحصائيات",
      });
    } finally {
      updateState({ loading: false });
    }
  }, [technicienId, updateState]);

  /** ✅ تنفيذ الجلب المتوازي */
  const refreshAll = useCallback(async () => {
    if (!technicienId) return;
    updateState({ loading: true, error: null });
    try {
      const [tasksRes, statsRes] = await Promise.all([
        axiosClient.get(Route_Api_TechnicienTasks.replace(":technicienId", technicienId)),
        axiosClient.get(Route_Api_TechnicienStats.replace(":technicienId", technicienId)),
      ]);
      updateState({
        tchTasks: tasksRes.data,
        tchStats: statsRes.data,
        error: null,
      });
    } catch (err) {
      console.error(err);
      updateState({ error: "فشل في جلب بيانات الفني", tchTasks: null, tchStats: null });
    } finally {
      updateState({ loading: false });
    }
  }, [technicienId, updateState]);

  /** ✅ الجلب عند تغيير الفني */
  useEffect(() => {
    refreshAll();
  }, [technicienId, refreshAll]);

  /** ✅ تجنب إعادة إنشاء الكائن عند كل render */
  const value = useMemo(
    () => ({
      ...state,
      technicienId,
      refreshTasks: () => fetchData("tasks"),
      refreshStats: () => fetchData("stats"),
      refreshAll,
    }),
    [state, technicienId, fetchData, refreshAll]
  );

  return (
    <TechnicienDashboardContext.Provider value={value}>
      {children}
    </TechnicienDashboardContext.Provider>
  );
};

export const useTechnicienDashboard = () => useContext(TechnicienDashboardContext);
