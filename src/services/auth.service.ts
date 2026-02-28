import api from '@/lib/api';
import adminApi from '@/lib/adminApi';

export interface LoginCredentials {
    email?: string;
    username?: string;
    password: string;
}

export interface RegisterData {
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    phone: string;
    bvn: string;
    password: string;
    password_confirmation: string;
    region: string;
}

export interface User {
    id: string | number; // Support both for compatibility
    username: string;
    name?: string;
    email: string;
    region?: string;
    tier?: string;
    items?: any;
    email_verified_at?: string;
    created_at: string;
    updated_at: string;
    isActive?: boolean;
}

export interface AuthResponse {
    user?: User;
    admin?: User;
    access_token: string;
    token_type: string;
}

export const authService = {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        if (credentials.username && !credentials.username.startsWith('@ts.')) {
            credentials.username = `@ts.${credentials.username}`;
        }
        const response = await api.post<AuthResponse>('/v1/auth/login', credentials);
        return response.data;
    },

    async register(data: RegisterData): Promise<AuthResponse> {
        if (data.username && !data.username.startsWith('@ts.')) {
            data.username = `@ts.${data.username}`;
        }
        const response = await api.post<AuthResponse>('/v1/auth/register', data);
        return response.data;
    },

    async adminLogin(credentials: LoginCredentials): Promise<AuthResponse> {
        const response = await adminApi.post<AuthResponse>('/login', credentials);
        return response.data;
    },

    async getAdminProfile(): Promise<User> {
        const response = await adminApi.get<User>('/me');
        return response.data;
    },

    async adminLogout(): Promise<void> {
        await adminApi.post('/logout');
    },

    async logout(): Promise<void> {
        await api.post('/logout');
    }
};
