import axios from 'axios';

export const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    withCredentials: true,
})
//axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL ; // URL الخاص بـ Laravel
//axios.defaults.withCredentials = true; // مهم جداً لـ Sanctum

//export default axios;