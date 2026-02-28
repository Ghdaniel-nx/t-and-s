import adminApi from '@/lib/adminApi';
import { User } from './auth.service';
import { Transaction, DataPurchase, CallRecord } from '@/lib/storage';

export interface AdminAccount {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    role: 'super_admin' | 'staff';
    avatar_url?: string | null;
    created_at?: string;
}

export interface AdminStats {
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    totalDataSold: number;
    totalCalls: number;
}

export interface ProviderStatusInfo {
    status: 'up' | 'down';
    mode: string;
}

export interface DashboardStats {
    totalUsers: number;
    systemWalletBalance: number;
    todaySales: number;
    todayProfit: number;
    failedTransactions: number;
    providerStatus: {
        epins: ProviderStatusInfo;
        vtu_africa: ProviderStatusInfo;
        lastChecked: string;
    };
}

export interface WalletAdjustment {
    userId: string | number;
    amount: number;
    type: 'credit' | 'debit';
    description: string;
}

export const adminService = {
    // Dashboard
    async getDashboardStats(): Promise<DashboardStats> {
        const response = await adminApi.get<DashboardStats>('/dashboard/stats');
        return response.data;
    },

    // User Management
    async getAllUsers(): Promise<User[]> {
        const response = await adminApi.get<User[]>('/users');
        return response.data;
    },

    async getAdmins(): Promise<AdminAccount[]> {
        const response = await adminApi.get<AdminAccount[]>('/admins');
        return response.data;
    },

    async createAdmin(payload: { name: string; email: string; phone?: string; role: 'super_admin' | 'staff'; }): Promise<{ admin: AdminAccount; temp_password: string }> {
        const response = await adminApi.post<{ admin: AdminAccount; temp_password: string }>('/admins', payload);
        return response.data;
    },

    async getUser(userId: string | number): Promise<User> {
        const response = await adminApi.get<User>(`/users/${userId}`);
        return response.data;
    },

    async toggleUserActive(userId: string | number): Promise<{ isActive: boolean }> {
        const response = await adminApi.post<{ isActive: boolean }>(`/users/${userId}/toggle-active`);
        return response.data;
    },

    async suspendUser(userId: string | number): Promise<void> {
        await adminApi.post(`/users/${userId}/suspend`);
    },

    async activateUser(userId: string | number): Promise<void> {
        await adminApi.post(`/users/${userId}/activate`);
    },

    async resetUserPin(userId: string | number): Promise<{ newPin: string }> {
        const response = await adminApi.post<{ newPin: string }>(`/users/${userId}/reset-pin`);
        return response.data;
    },

    // Wallet Management
    async getUserWallet(userId: string | number): Promise<{ naira: number; data: number }> {
        const response = await adminApi.get<{ naira: number; data: number }>(`/users/${userId}/wallet`);
        return response.data;
    },

    async adjustWallet(adjustment: WalletAdjustment): Promise<void> {
        await adminApi.post(`/users/${adjustment.userId}/wallet/adjust`, adjustment);
    },

    async getUserWalletTransactions(userId: string | number): Promise<Transaction[]> {
        const response = await adminApi.get<Transaction[]>(`/users/${userId}/wallet/transactions`);
        return response.data;
    },

    // Transactions
    async getAllTransactions(): Promise<Transaction[]> {
        const response = await adminApi.get<Transaction[]>('/transactions');
        return response.data;
    },

    async getUserTransactions(userId: string | number): Promise<Transaction[]> {
        const response = await adminApi.get<Transaction[]>(`/users/${userId}/transactions`);
        return response.data;
    },

    async getDataPurchases(): Promise<DataPurchase[]> {
        // This endpoint may need to be implemented on backend
        // const response = await adminApi.get<DataPurchase[]>('/purchases');
        // return response.data;
        return [];
    },

    async getAllCalls(): Promise<CallRecord[]> {
        // This endpoint may need to be implemented on backend
        // const response = await adminApi.get<CallRecord[]>('/calls');
        // return response.data;
        return [];
    },

    // Networks
    async getNetworks(): Promise<any[]> {
        const response = await adminApi.get('/networks');
        return response.data;
    },

    async toggleNetworkActive(networkId: number): Promise<{ isActive: boolean; message: string }> {
        const response = await adminApi.post(`/networks/${networkId}/toggle-active`);
        return response.data;
    },

    async syncNetworks(): Promise<{ message: string; count: number }> {
        const response = await adminApi.post('/networks/sync');
        return response.data;
    },

    // Data Plans
    async getDataPlans(): Promise<any[]> {
        const response = await adminApi.get('/data-plans');
        return response.data;
    },

    async syncDataPlans(network: string): Promise<{ message: string }> {
        const response = await adminApi.post('/data-plans/sync', { network });
        return response.data;
    },

    async importDataPlans(file: File): Promise<{ message: string; imported_count: number; errors: string[] }> {
        const formData = new FormData();
        formData.append('file', file);
        const response = await adminApi.post('/data-plans/import', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    async toggleDataPlanActive(planId: number): Promise<{ isActive: boolean; message: string }> {
        const response = await adminApi.post(`/data-plans/${planId}/toggle-active`);
        return response.data;
    },

    // Pricing
    async getPricing(): Promise<{ networkPricing: any[] }> {
        const response = await adminApi.get('/pricing');
        return response.data;
    },

    async updateNetworkMargin(networkCode: string, profitMarginPercent: number): Promise<{ message: string }> {
        const response = await adminApi.post('/pricing/network-margin', {
            networkCode,
            profitMarginPercent,
        });
        return response.data;
    },

    async bulkUpdateMargins(margins: { networkCode: string; profitMarginPercent: number }[]): Promise<{ message: string }> {
        const response = await adminApi.post('/pricing/bulk-update', { margins });
        return response.data;
    },

    // Provider Status
    async checkProviderStatus(): Promise<{ epins: ProviderStatusInfo; vtu_africa: ProviderStatusInfo; lastChecked: string }> {
        // Provider status is included in dashboard stats
        const stats = await this.getDashboardStats();
        return stats.providerStatus;
    },
};
