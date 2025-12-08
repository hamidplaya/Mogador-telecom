// AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { axiosClient } from "../api/axios";
import Cookies from 'js-cookie';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isChecking, setIsChecking] = useState(true);
    const [errors, setErrors] = useState(null); // ⭐ NEW
    const csrfToken = Cookies.get('XSRF-TOKEN');

    /* ----------------- 🔑 Login ----------------- */
    /*const login = async (email, password) => {

        await axiosClient.get('/sanctum/csrf-cookie', { withCredentials: true });

        try {
            const response = await axiosClient.post(
                '/login',
                { email, password },
                {
                    headers: {
                        Accept: 'application/json',
                        'X-XSRF-TOKEN': csrfToken,
                    },
                    withCredentials: true
                }
            );

            setErrors(null); // ⭐ نجاح → حذف الأخطاء
            await getUser();
            return response.status;

        } catch (error) {
            console.log("Login error:", error);

            if (error.response) {

                // 422 => Validations
                if (error.response.status === 422) {
                    setErrors(error.response.data.errors);
                    return { status: 422, errors: error.response.data.errors };
                }

                // 401 => Wrong password
                if (error.response.status === 401) {
                    setErrors({ message: "Email أو Password غير صحيح" });
                    return { status: 401, message: "Invalid credentials" };
                }
            }

            setErrors({ message: "حدث خطأ غير متوقع" });
            return { status: 500, message: "Unexpected error" };
        }
    };*/
    const login = async (email, password) => {
        await axiosClient.get('/sanctum/csrf-cookie', { withCredentials: true });

        try {
            const response = await axiosClient.post(
                '/login',
                { email, password },
                {
                    headers: {
                        Accept: 'application/json',
                        'X-XSRF-TOKEN': csrfToken,
                    },
                    withCredentials: true
                }
            );

            setErrors(null);

            // لو رجعنا user من /login نقدر نخزنه مباشرة:
            if (response.data) {
                setUser(response.data);
            } else {
                await getUser();
            }

            return { status: response.status, data: response.data };

        } catch (error) {
            if (error.response) {
                if (error.response.status === 403) {
                    setErrors({ message: error.response.data.message });
                    return { status: 403, message: error.response.data.message };
                }

                if (error.response.status === 422) {
                    setErrors(error.response.data.errors);
                    return { status: 422, errors: error.response.data.errors };
                }

                if (error.response.status === 401) {
                    setErrors({ message: "Email أو Password غير صحيح" });
                    return { status: 401, message: "Invalid credentials" };
                }
            }

            setErrors({ message: "حدث خطأ غير متوقع" });
            return { status: 500, message: "Unexpected error" };
        }
    };

    /* ----------------- 👤 Get User ----------------- */
    const getUser = async () => {
        try {
            const { data } = await axiosClient.get('/api/user');
            setUser(data);
        } catch {
            setUser(null);
        } finally {
            setIsChecking(false);
        }
    };

    /* ----------------- 🚪 Logout ----------------- */
    const logout = async () => {
        try {
            await axiosClient.get('/sanctum/csrf-cookie', { withCredentials: true });
            await axiosClient.post('/logout', {}, {
                headers: {
                    Accept: "application/json",
                    'X-XSRF-TOKEN': csrfToken
                },
                withCredentials: true
            });
            setUser(null);
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    useEffect(() => {
        getUser();
    }, []);

    return (
        <AuthContext.Provider value={{ user, isChecking, login, logout, errors }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
