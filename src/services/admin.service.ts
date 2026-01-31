import adminApi from '@/lib/adminApi';
import { User } from './auth.service';
import { Transaction, DataPurchase, CallRecord } from '@/lib/storage';

export interface AdminStats {
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    totalDataSold: number;
    totalCalls: number;
}

export const adminService = {
    // NOTE: These endpoints are not yet available in the backend. 
    // Returning empty/mock data to prevent dashboard crash.

    async getStats(): Promise<AdminStats> {
        // const response = await adminApi.get<AdminStats>('/stats');
        // return response.data;
        return {
            totalUsers: 0,
            activeUsers: 0,
            totalRevenue: 0,
            totalDataSold: 0,
            totalCalls: 0
        };
    },

    async getAllUsers(): Promise<User[]> {
        // const response = await adminApi.get<User[]>('/users');
        // return response.data;
        return [];
    },

    async toggleUserActive(userId: string | number): Promise<{ isActive: boolean }> {
        // const response = await adminApi.post<{ isActive: boolean }>(`/users/${userId}/toggle-active`);
        // return response.data;
        return { isActive: true };
    },

    async getAllTransactions(): Promise<Transaction[]> {
        // const response = await adminApi.get<Transaction[]>('/transactions');
        // return response.data;
        return [];
    },

    async getDataPurchases(): Promise<DataPurchase[]> {
        // const response = await adminApi.get<DataPurchase[]>('/purchases');
        // return response.data;
        return [];
    },

    async getAllCalls(): Promise<CallRecord[]> {
        // const response = await adminApi.get<CallRecord[]>('/calls');
        // return response.data;
        return [];
    },
};
