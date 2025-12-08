//UsersAdminContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { axiosClient } from "../api/axios";
import Cookies from "js-cookie";
import { Route_Api_UsersAdmin } from "../router";

const UsersAdminContext = createContext();

export const UsersAdminProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);


  /* ---------------- 🛡️ Utility ---------------- */
    const csrfToken = Cookies.get("XSRF-TOKEN");

    const withCsrf = useCallback(async (callback) => {
    await axiosClient.get("/sanctum/csrf-cookie", { withCredentials: true });
    return callback();
    }, []);


   /* ---------------- fetch Users ---------------- */
    const fetchUsers = useCallback(
            async ({
                search: newSearch = "",
            } = {}) => {
            setLoading(true);
            try {
                let url = `${Route_Api_UsersAdmin}`;
                if (newSearch) url += `?search=${encodeURIComponent(newSearch)}`;
                const res = await axiosClient.get(url);
                setUsers(res.data);

            } catch (error) {
                console.error("Erreur lors du chargement des Users:", error);
            } finally {
                setLoading(false);
            }
            },
            []
        );

     /* ---------------- 🔍 SEARCH ---------------- */
    const searchUsers = useCallback(
        (term) => fetchUsers({ search: term}),
        [fetchUsers]
    );


  /* ---------------- ➕ ADD Users---------------- */
    /*const addUser = useCallback(
    async (data) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.post(Route_Api_UsersAdmin, data, {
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
    );*/
    const addUser = useCallback(
        async (data) => {
            try {
            return await withCsrf(async () => {
                // بناء formData
                const formData = new FormData();
                formData.append("name", data.name);
                formData.append("email", data.email);
                formData.append("password", data.password);
                formData.append("role", data.role);
                if (typeof data.is_active !== "undefined") {
                formData.append("is_active", data.is_active ? 1 : 0);
                }
                if (data.profile_photo instanceof File) {
                formData.append("photo", data.profile_photo);
                }

                const res = await axiosClient.post(Route_Api_UsersAdmin, formData, {
                headers: {
                    Accept: "application/json",
                    "X-XSRF-TOKEN": csrfToken,
                    "Content-Type": "multipart/form-data",
                },
                withCredentials: true,
                });

                // تحوّل الاستجابة لشيء متناسق
                return { message: res.data.message, user: res.data.user, errors: null };
            });
            } catch (error) {
            if (error.response?.status === 422) return { errors: error.response.data.errors };
            throw error;
            }
        },
        [withCsrf, csrfToken]
    );

  /* ---------------- ✏️ UPDATE Users ---------------- */
    const updateUser = useCallback(
        async (id, data) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.put(
                `${Route_Api_UsersAdmin}/${id}`,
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
    const toggleActive = useCallback(
        async (id) => {
            try {
            return await withCsrf(async () => {
                const res = await axiosClient.patch(`${Route_Api_UsersAdmin}/${id}/toggle-active`, {}, {
                headers: { "X-XSRF-TOKEN": csrfToken },
                });
                return { user: res.data, message: "Status mis à jour" };
            });
            } catch (err) {
            return { error: err.response?.data?.message || "Erreur" };
            }
        },
        [withCsrf, csrfToken]
    );
   /* ---------------- ❌ DELETE ---------------- */
    const deleteUser = useCallback(
        async (id) => {
        try {
        return await withCsrf(async () => {
            const res = await axiosClient.delete(`${Route_Api_UsersAdmin}/${id}`, {
            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": csrfToken,
            },
            });
            return { message: res.data.message, error: null };
        });
        } catch (err) {
        const message =
            err.response?.data?.message ||
            "Erreur inconnue lors de la suppression.";
            return { message, error: true };
        } finally {
        setLoading(false);
        }
    },
    [withCsrf, csrfToken]
    );
    /* ---------------- 📸 Upload Profile Photo ---------------- */
    const uploadProfilePhoto = useCallback(
        async (id, file) => {
            const formData = new FormData();
            formData.append("photo", file);

            try {
            return await withCsrf(async () => {
                const res = await axiosClient.post(
                `${Route_Api_UsersAdmin}/${id}/profile-photo`,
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
    /* --------------- return ---------------- */
  return (
    <UsersAdminContext.Provider
      value={{
        users,
        loading,
        fetchUsers,
        addUser,
        updateUser,
        deleteUser,
        searchUsers,
        toggleActive,
        uploadProfilePhoto,
      }}
    >
      {children}
    </UsersAdminContext.Provider>
  );
};

export const useUsersAdmins = () => useContext(UsersAdminContext);
