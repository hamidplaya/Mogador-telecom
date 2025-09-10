import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from 'js-cookie';
import { Route_Api_Clients } from "../router";

const ClientContext = createContext();

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const [trashedclients, setTrashedclients] = useState([]);
  const [loading, setLoading] = useState(false);
  const csrfToken = Cookies.get('XSRF-TOKEN');
  // جلب كل العملاء
  const fetchClients = async (page = 1, perPage = 10) => {
        setLoading(true);
        try {
            const res = await axiosClient.get(`${Route_Api_Clients}?page=${page}&per_page=${perPage}`);
            setClients(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                per_page: res.data.per_page,
                total: res.data.total,
            });
        } catch (error) {
            return { errors: error };
        } finally {
            setLoading(false);
        }
  };
  // جلب  العملاء
  const searchClients = async (term, page = 1, perPage = 10) => {
    setLoading(true);
    try {
        const res = await axiosClient.get(`${Route_Api_Clients}?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`);
        setClients(res.data.data);
        setPagination({
            current_page: res.data.current_page,
            last_page: res.data.last_page,
            per_page: res.data.per_page,
            total: res.data.total,
        });
    } catch (error) {
       return { errors: error };
    } finally {
        setLoading(false);
    }
    };
  // إضافة عميل
  const addClient = async (data) => {
        setLoading(true); // شغّل التحميل
        try {
            // Get CSRF Token
            await axiosClient.get("/sanctum/csrf-cookie",{
                    withCredentials: true,
            });
            // ثم أرسل طلب الإضافة
           const res = await axiosClient.post({Route_Api_Clients}, data, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    },
                    withCredentials: true
            });
            fetchClients();
            return { message: res.data.message,  data: res.data, errors: null };
        } catch (error) {
            if (error.response && error.response.status === 422) {
                // أخطاء التحقق
                return { data: null, errors: error.response.data.errors };
            } else {
                // أي خطأ آخر
                throw error;
            }
        } finally {
            setLoading(false); // أوقف التحميل
        }
  };

  // تعديل عميل
  const updateClient = async (id, data) => {
        try {
            // Get CSRF Token
            await axiosClient.get("/sanctum/csrf-cookie",{});
            const res = await axiosClient.put(`${Route_Api_Clients}/${id}`, data, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    }});
            fetchClients();
            return { message: res.data.message, data: res.data, errors: null };
        } catch (error) {
            if (error.response && error.response.status === 422) {
                // أخطاء التحقق
                return { data: null, errors: error.response.data.errors };
            } else {
                // أي خطأ آخر
                throw error;
            }
        } finally {
            setLoading(false); // ✅ أوقف التحميل
        }
  };

  // حذف عميل (Soft Delete)
  const deleteClient = async (id) => {
        try {
            // Get CSRF Token
            await axiosClient.get("/sanctum/csrf-cookie",{});
            await axiosClient.delete(`${Route_Api_Clients}/${id}`, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    },
            });
            // إعادة تحميل قائمة العملاء بعد الحذف
            fetchClients();
        } catch (error) {
            return { errors: error };
        }
  };
  // جلب العملاء المحذوفين
    const fetchTrashedClients = async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get(`${Route_Api_Clients}/trashed`);
            setTrashedclients(res.data);
        } catch (error) {
            return { errors: error };
        } finally {
            setLoading(false);
        }
    };
  // استرجاع عميل محذوف (لو عندك SoftDeletes)
  const restoreClient = async (id) => {
        try {
            await axiosClient.get("/sanctum/csrf-cookie", {});
            const res = await axiosClient.post(`${Route_Api_Clients}/${id}/restore`, {}, {
            headers: {
                'Accept': 'application/json',
                'X-XSRF-TOKEN':csrfToken,
            }});
            fetchClients();
            fetchTrashedClients();

            return { message: res.data.message, errors: null };
        } catch (error) {
            return {
                message: null,
                errors: error.response?.data?.message || "حدث خطأ غير متوقع"
            };
        }
  };
  // حذف عميل نهائيًا
  const forceDeleteClient = async (id) => {
    try {
        await axiosClient.get("/sanctum/csrf-cookie");

        const res = await axiosClient.delete(`${Route_Api_Clients}/${id}/force`, {
        headers: {
            'Accept': 'application/json',
            'X-XSRF-TOKEN': csrfToken,
        }});
        fetchTrashedClients(); // يعيد تحميل القائمة المحذوفة
        return { message: res.data.message, errors: null };
    } catch (error) {
        return {
            message: null,
            errors: error.response?.data?.message || "حدث خطأ غير متوقع"
        };
    }
    };

  // تحميل العملاء عند التشغيل
  useEffect(() => {
    fetchClients();
  }, []);

  return (
    <ClientContext.Provider
      value={{
        clients,
        loading,
        fetchClients,
        addClient,
        updateClient,
        deleteClient,
        restoreClient,
        fetchTrashedClients,
        searchClients,
        trashedclients,
        forceDeleteClient,
        pagination,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
};

// hook للاستخدام بسهولة
export const useClients = () => useContext(ClientContext);
