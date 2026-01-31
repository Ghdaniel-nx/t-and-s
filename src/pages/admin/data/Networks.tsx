import { useState } from "react";
import { Plus, Power, PowerOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
    const [networks, setNetworks] = useState<Network[]>([
        { id: 1, name: "MTN", code: "mtn", isActive: true, totalPlans: 45, logo: "🟡" },
        { id: 2, name: "Airtel", code: "airtel", isActive: true, totalPlans: 38, logo: "🔴" },
        { id: 3, name: "Glo", code: "glo", isActive: true, totalPlans: 32, logo: "🟢" },
        { id: 4, name: "9mobile", code: "9mobile", isActive: false, totalPlans: 28, logo: "🟢" },
    ]);

    const toggleNetwork = (id: number) => {
        setNetworks((prev) =>
            prev.map((net) =>
                net.id === id ? { ...net, isActive: !net.isActive } : net
            )
        );
        toast({
            title: "Network Updated",
            description: "Network status changed successfully",
        });
    };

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
                <Button>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync Networks
                </Button>
            </div>

            {/* Networks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {networks.map((network) => (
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
                ))}
            </div>
        </div>
    );
}
