import { useState } from "react";
import { RefreshCw, Search, Power, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface DataPlan {
    id: number;
    network: string;
    name: string;
    size: string;
    validity: string;
    price: number;
    sellingPrice: number;
    isActive: boolean;
    planCode: string;
}

export default function DataPlans() {
    const { toast } = useToast();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedNetwork, setSelectedNetwork] = useState("all");
    const [plans, setPlans] = useState<DataPlan[]>([
        {
            id: 1,
            network: "MTN",
            name: "1GB Daily",
            size: "1GB",
            validity: "1 Day",
            price: 250,
            sellingPrice: 280,
            isActive: true,
            planCode: "MTN-1GB-1D",
        },
        {
            id: 2,
            network: "MTN",
            name: "2GB Weekly",
            size: "2GB",
            validity: "7 Days",
            price: 500,
            sellingPrice: 550,
            isActive: true,
            planCode: "MTN-2GB-7D",
        },
        {
            id: 3,
            network: "Airtel",
            name: "1.5GB Monthly",
            size: "1.5GB",
            validity: "30 Days",
            price: 950,
            sellingPrice: 1000,
            isActive: true,
            planCode: "ART-1.5GB-30D",
        },
        {
            id: 4,
            network: "Glo",
            name: "3GB Monthly",
            size: "3GB",
            validity: "30 Days",
            price: 1400,
            sellingPrice: 1500,
            isActive: false,
            planCode: "GLO-3GB-30D",
        },
    ]);

    const syncPlans = () => {
        toast({
            title: "Syncing Plans",
            description: "Fetching latest plans from Epins...",
        });
    };

    const togglePlan = (id: number) => {
        setPlans((prev) =>
            prev.map((plan) =>
                plan.id === id ? { ...plan, isActive: !plan.isActive } : plan
            )
        );
    };

    const filteredPlans = plans.filter((plan) => {
        const matchesSearch =
            plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            plan.planCode.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesNetwork =
            selectedNetwork === "all" || plan.network === selectedNetwork;
        return matchesSearch && matchesNetwork;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Data Plans</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage data plans from all networks
                    </p>
                </div>
                <Button onClick={syncPlans}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync from Epins
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                        type="text"
                        placeholder="Search plans..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                        <SelectValue placeholder="Filter by network" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Networks</SelectItem>
                        <SelectItem value="MTN">MTN</SelectItem>
                        <SelectItem value="Airtel">Airtel</SelectItem>
                        <SelectItem value="Glo">Glo</SelectItem>
                        <SelectItem value="9mobile">9mobile</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Plans Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Network
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Plan
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Size
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Validity
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Cost
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Selling Price
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Status
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPlans.map((plan) => (
                                <tr
                                    key={plan.id}
                                    className="border-b border-slate-200 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                >
                                    <td className="p-4">
                                        <span className="font-medium text-slate-900 dark:text-white">
                                            {plan.network}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div>
                                            <p className="font-medium text-slate-900 dark:text-white">
                                                {plan.name}
                                            </p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                                                {plan.planCode}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                        {plan.size}
                                    </td>
                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                        {plan.validity}
                                    </td>
                                    <td className="p-4 text-sm font-medium text-slate-900 dark:text-white">
                                        ₦{plan.price.toLocaleString()}
                                    </td>
                                    <td className="p-4 text-sm font-medium text-green-600">
                                        ₦{plan.sellingPrice.toLocaleString()}
                                    </td>
                                    <td className="p-4">
                                        <span
                                            className={cn(
                                                "px-3 py-1 rounded-full text-xs font-medium",
                                                plan.isActive
                                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                            )}
                                        >
                                            {plan.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="outline">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={plan.isActive ? "destructive" : "default"}
                                                onClick={() => togglePlan(plan.id)}
                                            >
                                                <Power className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
