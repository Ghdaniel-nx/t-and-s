import api from '@/lib/api';
import { User } from './auth.service';

export const userService = {
    async getCurrentUser(): Promise<User> {
        const response = await api.get<User>('/v1/user');
        return response.data;
    },

    async getDataPlans(): Promise<any[]> {
        const response = await api.get<{ plans: any[] }>('/v1/data/plans');
        return response.data.plans;
    },

    async getPlansByNetwork(network: string): Promise<any[]> {
        const response = await api.get<{ plans: any[] }>(`/v1/data/plans/${network}`);
        return response.data.plans;
    },

    async purchaseData(data: { network: string; plan_id: number; phone: string }) {
        const response = await api.post('/v1/data/purchase', data);
        return response.data;
    },

    async scheduleData(data: { plan_id: number; phone_number: string; scheduled_for: string }) {
        const response = await api.post('/v1/data/schedule', data);
        return response.data;
    }
};
