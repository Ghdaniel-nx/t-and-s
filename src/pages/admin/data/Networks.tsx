import { useState, useEffect } from "react";
import { Plus, Power, PowerOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin.service";

interface Network {
    id: number;
    name: string;
    code: string;
    isActive: boolean;
    totalPlans: number;
    logo: string;
}

export default function Networks() {
    const { toast } = useToast();
    const [networks, setNetworks] = useState<Network[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        fetchNetworks();
    }, []);

    const fetchNetworks = async () => {
        try {
            setIsLoading(true);
            const data = await adminService.getNetworks();
            setNetworks(data);
        } catch (error) {
            console.error("Failed to fetch networks:", error);
            toast({
                title: "Error",
                description: "Failed to load networks",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const toggleNetwork = async (id: number) => {
        try {
            const result = await adminService.toggleNetworkActive(id);

            // Update local state
            setNetworks((prev) =>
                prev.map((net) =>
                    net.id === id ? { ...net, isActive: result.isActive } : net
                )
            );

            toast({
                title: "Network Updated",
                description: result.message,
            });
        } catch (error) {
            console.error("Failed to toggle network:", error);
            toast({
                title: "Error",
                description: "Failed to update network status",
                variant: "destructive",
            });
        }
    };

    const syncNetworks = async () => {
        try {
            setIsSyncing(true);
            const result = await adminService.syncNetworks();

            toast({
                title: "Networks Synced",
                description: result.message,
            });

            // Refresh networks list
            await fetchNetworks();
        } catch (error) {
            console.error("Failed to sync networks:", error);
            toast({
                title: "Sync Failed",
                description: "Failed to sync networks",
                variant: "destructive",
            });
        } finally {
            setIsSyncing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Networks</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage network providers and their availability
                    </p>
                </div>
                <Button onClick={syncNetworks} disabled={isSyncing}>
                    <RefreshCw className={cn("w-4 h-4 mr-2", isSyncing && "animate-spin")} />
                    {isSyncing ? "Syncing..." : "Sync Networks"}
                </Button>
            </div>

            {/* Networks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {networks.length > 0 ? (
                    networks.map((network) => (
                        <div
                            key={network.id}
                            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-4xl">{network.logo}</div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">
                                            {network.name}
                                        </h3>
                                        <p className="text-sm text-slate-600 dark:text-slate-400">
                                            {network.totalPlans} plans
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => toggleNetwork(network.id)}
                                    className={cn(
                                        "p-2 rounded-lg transition-colors",
                                        network.isActive
                                            ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                                            : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                    )}
                                >
                                    {network.isActive ? (
                                        <Power className="w-5 h-5" />
                                    ) : (
                                        <PowerOff className="w-5 h-5" />
                                    )}
                                </button>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-600 dark:text-slate-400">Status</span>
                                    <span
                                        className={cn(
                                            "px-2 py-1 rounded-full text-xs font-medium",
                                            network.isActive
                                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                        )}
                                    >
                                        {network.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-600 dark:text-slate-400">Code</span>
                                    <span className="font-mono text-slate-900 dark:text-white">
                                        {network.code}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full p-8 text-center text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                        No networks found. Click 'Sync Networks' to initialize.
                    </div>
                )}
            </div>
        </div>
    );
}
