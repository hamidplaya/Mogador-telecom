import { createContext, useContext, useEffect, useState } from "react";
import { axiosClient } from "../api/axios";
import Cookies from 'js-cookie';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
        const [user, setUser] = useState(null);
        const [isChecking, setIsChecking] = useState(true); // حالة التحقق
        const csrfToken = Cookies.get('XSRF-TOKEN');

        // تسجيل الدخول
        const login = async (email, password) => {

            await axiosClient.get('/sanctum/csrf-cookie',{
                    withCredentials: true,
            }); // خطوة ضرورية مع Sanctum
            try {
                const response = await axiosClient.post('/login', { email :email, password:password }, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    },
                    withCredentials: true
                });
                //console.log(response);
                await getUser();
                return response.status;
            } catch (error) {
                console.log( error,'فشل تسجيل الدخول' );
            }
        };

        // جلب بيانات المستخدم
        const getUser = async () => {
            try {
                const { data } = await axiosClient.get('/api/user');
                setUser(data);
            } catch {
                setUser(null);
            } finally {
                setIsChecking(false); // إيقاف التحقق دائمًا
            }
        };

        // تسجيل الخروج
        const logout = async () => {

            try {
                // خطوة مهمة: تأكد من جلب csrf-cookie
                await axiosClient.get('/sanctum/csrf-cookie', {
                    withCredentials: true
                });

                await axiosClient.post('/logout', {}, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    },
                    withCredentials: true
                });
                console.log("تسجيل الخروج:");
                setUser(null);
            } catch (error) {
                console.error("فشل تسجيل الخروج:", error);
                // يمكن مسح الـ user محليًا عند الحاجة
                //setUser(null);
            }

        };

        // عند تحميل التطبيق
        useEffect(() => {
            getUser();
        }, []);

        return (
            <AuthContext.Provider value={{ user, isChecking, login, logout }}>
                {children}
            </AuthContext.Provider>
        );
};

// Hook للوصول للكونتكست بسهولة
export const useAuth = () => useContext(AuthContext);
