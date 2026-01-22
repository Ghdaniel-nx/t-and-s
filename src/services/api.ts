import axios, { type AxiosRequestConfig } from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor to add the auth token header to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle common errors (like 401 Unauthorized)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Optional: Handle 401 errors globally (e.g., redirect to login)
        // if (error.response && error.response.status === 401) {
        //   localStorage.removeItem('access_token');
        //   window.location.href = '/login';
        // }
        return Promise.reject(error);
    }
);

export default api;

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await api.request<T>(config);
    return response.data;
}

export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, method: 'GET', url });
}

export async function post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, method: 'POST', url, data });
}

export async function put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, method: 'PUT', url, data });
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return request<T>({ ...config, method: 'DELETE', url });
}
