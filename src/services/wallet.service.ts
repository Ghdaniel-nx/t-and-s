import api from '@/lib/api';
import { WalletBalance } from '@/lib/storage';

export const walletService = {
    async getBalance(): Promise<WalletBalance> {
        const response = await api.get('/v1/wallet');
        const { balance, virtual_account, uptime_points } = response.data;

        return {
            naira: balance,
            data: 0, // Placeholder as data is not yet implemented in backend
            uptimePoints: uptime_points || 0,
            virtual_account: virtual_account
        };
    }
};
