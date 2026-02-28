import api from "@/lib/api";

export interface DataPool {
    id: number;
    owner_id: number;
    name: string;
    total_volume_mb: number;
    status: 'active' | 'paused' | 'exhausted';
    created_at: string;
    owner?: {
        username: string;
    };
    members?: DataPoolMember[];
}

export interface DataPoolMember {
    id: number;
    pool_id: number;
    user_id: number;
    allotted_quota_mb: number;
    used_quota_mb: number;
    status: 'pending' | 'accepted' | 'rejected';
    user?: {
        username: string;
    };
    pool?: DataPool;
}

export const dataPoolService = {
    getPools: async () => {
        const response = await api.get('/v1/data-pools');
        return response.data;
    },

    createPool: async (name: string) => {
        const response = await api.post('/v1/data-pools', { name });
        return response.data;
    },

    inviteMember: async (poolId: number, username: string, quotaMb: number) => {
        const fullUsername = username.startsWith('@ts.') ? username : `@ts.${username}`;
        const response = await api.post(`/v1/data-pools/${poolId}/invite`, {
            username: fullUsername,
            quota_mb: quotaMb,
        });
        return response.data;
    },

    updateMembership: async (membershipId: number, status: 'accepted' | 'rejected') => {
        const response = await api.post(`/v1/data-pools/memberships/${membershipId}/update`, {
            status,
        });
        return response.data;
    },

    fundPool: async (poolId: number, planId: number) => {
        const response = await api.post(`/v1/data-pools/${poolId}/contribute`, {
            plan_id: planId,
        });
        return response.data;
    },

    fetchData: async (poolId: number, planId: number, phone: string) => {
        const response = await api.post(`/v1/data-pools/${poolId}/fetch`, {
            plan_id: planId,
            phone,
        });
        return response.data;
    },
};
