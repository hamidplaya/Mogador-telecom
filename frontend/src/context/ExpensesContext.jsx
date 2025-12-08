//ExpensesContext.jsx
import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_projectExpense, Route_Api_Projects } from "../router";
import { useLocation, useParams } from "react-router-dom";

const ExpensesContext = createContext();

export const ExpensesProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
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
  const { projectId: projectIdFromPath } = useParams();
  const projectIdFromQuery = queryParams.get("projectId");
  const projectId = projectIdFromPath || projectIdFromQuery;

  const pathExpense = Route_Api_projectExpense;

  const csrfToken = Cookies.get("XSRF-TOKEN");

  /* ---------------- 🛡️ Utility ----------------*/
  const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
  }, []);

  /* ---------------- 💳 GET Expenses ---------------- */
  const fetchExpenses = useCallback(
    async ({
      page = pagination.current_page,
      perPage = pagination.per_page,
      search: newSearch = "",
      //projectId: customprojectId,
    } = {}) => {
      setLoading(true);
      try {
        /*let url = `${pathExpense}?page=${page}&per_page=${perPage}`;
        if (newSearch) url += `&search=${encodeURIComponent(newSearch)}`;
        if (projectId)
          url += `&projectId=${projectId}`;*/
        let url = `${pathExpense}?page=${page}&per_page=${perPage}`;

        if (newSearch)
          url += `&search=${encodeURIComponent(newSearch)}`;

        // ✅ أضف projectId تلقائيًا إذا وُجد في URL
        if (projectId)
          url += `&project_id=${projectId}`;

        const res = await axiosClient.get(url);
        setExpenses(res.data.data);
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
    [ pagination.current_page, pagination.per_page]
  );
  /* ---------------- ➕ ADD ---------------- */
    const addExpense = useCallback(
      async (data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.post(pathExpense, data, {
              headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
              },
              withCredentials: true,
            });
            //await fetchExpenses();
            return { message: res.data.message, errors: null };
          });
        } catch (error) {
          if (error.response?.status === 422)
            return { errors: error.response.data.errors };
          throw error;
        }
      },
      [withCsrf, csrfToken/*, fetchExpenses*/]
    );

    /* ---------------- ✏️ UPDATE ---------------- */
    const updateExpense = useCallback(
      async (id, data) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.put(
              `${pathExpense}/${id}`,
              data,
              {
                headers: {
                  Accept: "application/json",
                  "X-XSRF-TOKEN": csrfToken,
                },
              }
            );
            //await fetchExpenses();
            return { message: res.data.message, errors: null };
          });
        } catch (error) {
          if (error.response?.status === 422)
            return { errors: error.response.data.errors };
          throw error;
        }
      },
      [withCsrf, csrfToken/*, fetchExpenses*/]
    );

    /* ---------------- ❌ DELETE ---------------- */
    const deleteExpense = useCallback(
      async (id) => {
        try {
          return await withCsrf(async () => {
            const res = await axiosClient.delete(`${pathExpense}/${id}`, {
              headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
              },
            });
            //await fetchExpenses();
            return { message: res.data.message, errors: null };
          });
        } finally {
          setLoading(false);
        }
      },
      [withCsrf, csrfToken/*, fetchExpenses*/]
    );
  /* ---------------- 🔍 SEARCH ---------------- */

  /* ---------------- 🧾 GET Projects ---------------- */
    const getProjects = useCallback(
      async (term = "", page = 1, perPage = pagination.per_page) => {
        setLoading(true);
        try {
          let url = `${Route_Api_Projects}?page=${page}&per_page=${perPage}`;
          if (term && term.trim() !== "") {
            url += `&search=${encodeURIComponent(term.trim())}`;
          }

          const res = await axiosClient.get(url);
          setProjects(res.data.data || []);
          setPagination({
            current_page: res.data.current_page ?? page,
            last_page: res.data.last_page ?? 1,
            per_page: res.data.per_page ?? perPage,
            total:
              res.data.total ??
              (res.data.data ? res.data.data.length : 0),
          });
        } catch (err) {
          setProjects([]);
        } finally {
          setLoading(false);
        }
      },
      [pagination.per_page]
    );
  /* ---------------- 🔁 AUTO FETCH ---------------- */

  return (
    <ExpensesContext.Provider
      value={{
        expenses,
        pagination,
        loading,
        search,
        setSearch,
        fetchExpenses,
        addExpense,
        updateExpense,
        deleteExpense,
        projects,
        getProjects,
      }}
    >
      {children}
    </ExpensesContext.Provider>
  );
};

export const useExpenses = () => useContext(ExpensesContext);
