import axios from 'axios';

const adminApi = axios.create({
    baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api') + '/admin/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

adminApi.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("admin_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

adminApi.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            sessionStorage.removeItem("admin_token");
            window.location.href = "/admin/login";
        }
        return Promise.reject(err);
    }
);

export default adminApi;
