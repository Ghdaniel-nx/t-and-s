import api from '@/lib/api';
import { User } from './auth.service';

export const userService = {
    async getCurrentUser(): Promise<User> {
        const response = await api.get<User>('/v1/user');
        return response.data;
    },

    // Add more user-related methods as needed
    // async updateProfile(data: Partial<User>) { ... }
};
