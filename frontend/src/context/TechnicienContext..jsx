import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axios";
import Cookies from 'js-cookie';

const TechnicienContext = createContext();

export const TechnicienProvider = ({ children }) => {
  const [techniciens, setTechniciens] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const [trashedtechniciens, setTrashedtechniciens] = useState([]);
  const [loading, setLoading] = useState(false);
  const csrfToken = Cookies.get('XSRF-TOKEN');
  // جلب كل العملاء
  const fetchTechniciens = async (page = 1, perPage = 10) => {
        setLoading(true);
        try {
            const res = await axiosClient.get(`/api/technicians?page=${page}&per_page=${perPage}`);
            setTechniciens(res.data.data);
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
  // حذف Technicien (Soft Delete)
  const deleteTechnicien = async (id) => {
    setLoading(true);
    try {
      await axiosClient.get("/sanctum/csrf-cookie");
      const res = await axiosClient.delete(`/api/technicians/${id}`, {
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": csrfToken,
        },
      });
      await fetchTechniciens();
      return { message: res.data.message, errors: null };
    } catch (error) {
      return { errors: error.response.data.errors };
    }
    finally {
      setLoading(false);
    }
  };
  // جلب  Techniciens
  const searchTechniciens = async (term, page = 1, perPage = 10) => {
    setLoading(true);
    try {
        const res = await axiosClient.get(`/api/technicians?search=${encodeURIComponent(term)}&page=${page}&per_page=${perPage}`);
        setTechniciens(res.data.data);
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
  // إضافة Technicien
  const addTechnicien= async (data) => {
        setLoading(true); // شغّل التحميل
        try {
            // Get CSRF Token
            await axiosClient.get("/sanctum/csrf-cookie",{});
            // ثم أرسل طلب الإضافة
           const res = await axiosClient.post("/api/technicians", data, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    }
            });
            fetchTechniciens();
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
  // تعديل Techniciens
  const updateTechnicien = async (id, data) => {
        try {
            // Get CSRF Token
            await axiosClient.get("/sanctum/csrf-cookie",{});
            const res = await axiosClient.put(`/api/technicians/${id}`, data, {
                    headers: {
                        'Accept': 'application/json',
                        'X-XSRF-TOKEN':csrfToken,
                    }});
            fetchTechniciens();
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
   // جلب Technicien المحذوفين
    const fetchTrashedTechniciens = async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get("/api/technicians/trashed");
            setTrashedtechniciens(res.data);
        } catch (error) {
            return { errors: error };
        } finally {
            setLoading(false);
        }
    };
  // استرجاع Technicien محذوف (لو عندك SoftDeletes)
  const restoreTechnicien = async (id) => {
        try {
            await axiosClient.get("/sanctum/csrf-cookie", {});
            const res = await axiosClient.post(`/api/technicians/${id}/restore`, {}, {
            headers: {
                'Accept': 'application/json',
                'X-XSRF-TOKEN':csrfToken,
            }});
            fetchTechniciens();
            fetchTrashedTechniciens();

            return { message: res.data.message, errors: null };
        } catch (error) {
            return {
                message: null,
                errors: error.response?.data?.message || "حدث خطأ غير متوقع"
            };
        }
  };
  // حذف Technicien نهائيًا
  const forceDeleteTechnicien = async (id) => {
    try {
        await axiosClient.get("/sanctum/csrf-cookie");

        const res = await axiosClient.delete(`/api/technicians/${id}/force`, {
        headers: {
            'Accept': 'application/json',
            'X-XSRF-TOKEN': csrfToken,
        }});
        fetchTrashedTechniciens(); // يعيد تحميل القائمة المحذوفة
        return { message: res.data.message, errors: null };
    } catch (error) {
        return {
            message: null,
            errors: error.response?.data?.message || "حدث خطأ غير متوقع"
        };
    }
    };
  // تحميل technicians عند التشغيل
  useEffect(() => {
    fetchTechniciens();
  }, []);

  return (
    <TechnicienContext.Provider
      value={{
        techniciens,
        loading,
        fetchTechniciens,
        addTechnicien,
        updateTechnicien,
        deleteTechnicien,
        restoreTechnicien,
        fetchTrashedTechniciens,
        searchTechniciens,
        trashedtechniciens,
        forceDeleteTechnicien,
        pagination,
      }}
    >
      {children}
    </TechnicienContext.Provider>
  );
};

// hook للاستخدام بسهولة
export const useTechniciens = () => useContext(TechnicienContext);
