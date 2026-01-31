import api from '@/lib/api';
import { WalletBalance } from '@/lib/storage';

export const walletService = {
    async getBalance(): Promise<WalletBalance> {
        // According to user request: GET /api/v1/wallet (inferred from "const res = await api.get('/v1/wallet')")
        // Note: api baseURL is already /api, so request should be /v1/wallet
        const response = await api.get<{ balance: WalletBalance }>('/v1/wallet');
        return response.data.balance;
    }
};
