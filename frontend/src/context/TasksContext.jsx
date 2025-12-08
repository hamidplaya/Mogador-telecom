//TasksContext.jsx
import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_Projects, Route_Api_projectTask, Route_Api_projectTaskVehicle, Route_Api_Techniciens, Route_Api_Vehicles } from "../router";
import { useLocation, useParams } from "react-router-dom";

const TasksContext = createContext();

export const TasksProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(false);
  //const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const { projectId: projectIdFromPath } = useParams();
  const projectIdFromQuery = queryParams.get("projectId");
  const projectId = projectIdFromPath || projectIdFromQuery;

  const pathTask = Route_Api_projectTask;

  const csrfToken = Cookies.get("XSRF-TOKEN");

  /* ---------------- 🛡️ Utility ----------------*/
  const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
  }, []);

  /* ---------------- 💳 GET Tasks ---------------- */
  const fetchTasks = useCallback(
    async ({
      page = pagination.current_page,
      perPage = pagination.per_page,
      search: newSearch = "",
      //projectId: customprojectId,
    } = {}) => {
      setLoading(true);
      try {
        let url = `${pathTask}?page=${page}&per_page=${perPage}`;
        if (newSearch) url += `&search=${encodeURIComponent(newSearch)}`;
       /* if (customprojectId || projectId)
          url += `&projectId=${customprojectId || projectId}`;*/

        const res = await axiosClient.get(url);
        setTasks(res.data.data);
        setPagination({
          current_page: res.data.current_page,
          last_page: res.data.last_page,
          per_page: res.data.per_page,
          total: res.data.total,
        });
      } catch (error) {
        console.error("Erreur lors du chargement des Dépenses:", error);
      } finally {
        setLoading(false);
      }
    },
    [/*projectId,*/ pagination.current_page, pagination.per_page]
  );
  /* ---------------- ➕ ADD ---------------- */
    const addTask = useCallback(
      async (data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.post(pathTask, data, {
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
    const updateTask = useCallback(
      async (id, data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.put(
              `${pathTask}/${id}`,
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
    const deleteTask = useCallback(
      async (id) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.delete(`${pathTask}/${id}`, {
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
    /* ---------------- ❌ delete Project Task Vehicle ---------------- */
    const deleteProjectTaskVehicle = useCallback(
      async (id) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_projectTaskVehicle}/${id}`, {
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
  /* ---------------- 🔍 SEARCH ---------------- */

  /* ---------------- 🧾 GET Vehicles ----------------*/
    const getVehicles = useCallback(
      async (term = "", page = 1, perPage = pagination.per_page) => {
        setLoading(true);
        try {
          let url = `${Route_Api_Vehicles}?page=${page}&per_page=${perPage}`;
          if (term && term.trim() !== "") {
            url += `&search=${encodeURIComponent(term.trim())}`;
          }

          const res = await axiosClient.get(url);
          setVehicles(res.data || []);
          setPagination({
            current_page: res.data.current_page ?? page,
            last_page: res.data.last_page ?? 1,
            per_page: res.data.per_page ?? perPage,
            total:
              res.data.total ??
              (res.data.data ? res.data.data.length : 0),
          });
        } catch (err) {
          setVehicles([]);
        } finally {
          setLoading(false);
        }
      },
      [pagination.per_page]
    );
     /* ---------------- 🧾 GET Technicians ----------------*/
    const getTechnicians = useCallback(
      async (term = "", page = 1, perPage = pagination.per_page) => {
        setLoading(true);
        try {
          let url = `${Route_Api_Techniciens}?page=${page}&per_page=${perPage}`;
          if (term && term.trim() !== "") {
            url += `&search=${encodeURIComponent(term.trim())}`;
          }

          const res = await axiosClient.get(url);
          setTechnicians(res.data || []);
          setPagination({
            current_page: res.data.current_page ?? page,
            last_page: res.data.last_page ?? 1,
            per_page: res.data.per_page ?? perPage,
            total:
              res.data.total ??
              (res.data.data ? res.data.data.length : 0),
          });
        } catch (err) {
          setTechnicians([]);
        } finally {
          setLoading(false);
        }
      },
      [pagination.per_page]
    );
  /* ---------------- 🔁 AUTO FETCH ---------------- */

  return (
    <TasksContext.Provider
      value={{
        tasks,
        pagination,
        loading,
        /*search,
        setSearch,*/
        fetchTasks,
        addTask,
        updateTask,
        deleteTask,
        vehicles,
        getVehicles,
        technicians,
        getTechnicians,
        deleteProjectTaskVehicle,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
};

export const useTasks = () => useContext(TasksContext);
