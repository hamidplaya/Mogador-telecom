import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_projectExpense, Route_Api_ProjectStats, Route_Api_projectTask } from "../router";
import { useParams } from "react-router-dom";

const ProjectDashboardContext = createContext();

export const ProjectDashboardProvider = ({ children }) => {
  const [projectTasks, setProjectTasks] = useState([]);
  const [projectExpenses, setProjectExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [prjStats, setPrjStats] = useState(null);
  const [error, setError] = useState(null);


  const csrfToken = Cookies.get("XSRF-TOKEN");
  const { projectId } = useParams();
  const pathExpense = Route_Api_projectExpense;
  const pathTask = Route_Api_projectTask;

  const fetchProjectTasks = async () => {
    if (!projectId) return; // ⬅️ هنا الشرط
    setLoading(true);
    try {
      const res = await axiosClient.get(`${pathTask}?project_id=${projectId}`);
      setProjectTasks(res.data);
    } finally {
      setLoading(false);
    }
  };
  const fetchProjectExpenses = async () => {
    if (!projectId) return; // ⬅️ هنا الشرط
    setLoading(true);
    try {
      const res = await axiosClient.get(`${pathExpense}?project_id=${projectId}`);
      setProjectExpenses(res.data);
    } finally {
      setLoading(false);
    }
  };

  const getStats = async () => {
        if (!projectId) return;
        setLoading(true);
        setError(null);
        try {
            let url = Route_Api_ProjectStats.replace(":projectId", projectId);
            const res = await axiosClient.get(url);
            setPrjStats(res.data);
        } catch (err) {
            setError("فشل في جلب إحصائيات العميل");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

  const addProjectTask = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(pathTask, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchProjectTasks();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };
  const addProjectExpense = async (data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
      const res = await axiosClient.post(pathExpense, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
        withCredentials: true,
      });
      await fetchProjectExpenses();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateProjectTasks = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${pathTask}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjectTasks();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const updateProjectExpense = async (id, data) => {
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.put(`${pathExpense}/${id}`, data, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjectExpenses();
      return { message: res.data.message, errors: null };
    } catch (error) {
      if (error.response?.status === 422) {
        return { errors: error.response.data.errors };
      }
      throw error;
    }
  };

  const deleteProjectTask = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.delete(`${pathTask}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjectTasks();
      return { message: res.data.message, errors: null };
    } catch (error) {
      return { errors: error.response.data.errors };
    }
    finally {
      setLoading(false);
    }
  };
  const deleteProjectExpense = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.delete(`${pathExpense}/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchProjectExpenses();
      return { message: res.data.message, errors: null };
    } catch (error) {
      return { errors: error.response.data.errors };
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectTasks();
    fetchProjectExpenses();
    getStats();
  }, []);

  return (
    <ProjectDashboardContext.Provider
      value={{
        projectTasks,
        projectExpenses,
        addProjectTask,
        addProjectExpense,
        updateProjectTasks,
        updateProjectExpense,
        deleteProjectTask,
        deleteProjectExpense,
        loading,
        prjStats,
        error,
        projectId,
        refreshStats: getStats,
      }}
    >
      {children}
    </ProjectDashboardContext.Provider>
  );
};

export const useProjectDashboard = () => useContext(ProjectDashboardContext);
