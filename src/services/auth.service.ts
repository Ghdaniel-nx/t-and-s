import api, { adminApi } from './api';

export interface LoginCredentials {
    email?: string;
    username?: string;
    password: string;
}

export interface RegisterData {
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    region: string;
}

export interface User {
    id: string | number; // Support both for compatibility
    username: string;
    email: string;
    region?: string;
    tier?: string;
    items?: any;
    email_verified_at?: string;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    user?: User;
    admin?: User;
    access_token: string;
    token_type: string;
}

export const authService = {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/v1/auth/login', credentials);
        return response.data;
    },

    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/v1/auth/register', data);
        return response.data;
    },

    async adminLogin(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>('/admin/v1/login', credentials);
        return response.data;
    },

    async getAdminProfile(): Promise<User> {
        const response = await api.get<User>('/admin/v1/me');
        return response.data;
    },

    async adminLogout(): Promise<void> {
        await adminApi.post('/logout');
    },

    async logout(): Promise<void> {
        await api.post('/logout');
    }
};
