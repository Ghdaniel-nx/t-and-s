import { useState, useEffect, useRef } from "react";
import { RefreshCw, Search, Power, Edit, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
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
    volume: string;
    validity: string;
    provider_price: number;
    selling_price: number;
    is_active: boolean;
    code: string;
    provider: string;
}

export default function DataPlans() {
    const { toast } = useToast();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedNetwork, setSelectedNetwork] = useState("all");
    const [plans, setPlans] = useState<DataPlan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isImporting, setIsImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            setIsLoading(true);
            const data = await adminService.getDataPlans();
            setPlans(data);
        } catch (error) {
            console.error("Failed to fetch plans:", error);
            toast({
                title: "Error",
                description: "Failed to load data plans",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            setIsImporting(true);
            toast({
                title: "Importing Plans",
                description: "Processing CSV file...",
            });

            const result = await adminService.importDataPlans(file);

            if (result.errors && result.errors.length > 0) {
                toast({
                    title: "Import Completed with Issues",
                    description: `Imported ${result.imported_count} plans. Some rows had errors.`,
                    variant: "destructive",
                });
            } else {
                toast({
                    title: "Import Successful",
                    description: `Successfully imported ${result.imported_count} data plans.`,
                });
            }

            // Refresh the plans list
            await fetchPlans();
        } catch (error) {
            console.error("Failed to import plans:", error);
            toast({
                title: "Import Failed",
                description: "Failed to process CSV file",
                variant: "destructive",
            });
        } finally {
            setIsImporting(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const togglePlan = async (id: number) => {
        try {
            const result = await adminService.toggleDataPlanActive(id);

            // Update local state
            setPlans((prev) =>
                prev.map((plan) =>
                    plan.id === id ? { ...plan, is_active: result.isActive } : plan
                )
            );

            toast({
                title: "Plan Updated",
                description: result.message,
            });
        } catch (error) {
            console.error("Failed to toggle plan:", error);
            toast({
                title: "Error",
                description: "Failed to update plan status",
                variant: "destructive",
            });
        }
    };

    const filteredPlans = plans.filter((plan) => {
        const matchesSearch =
            plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (plan.code?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
        const matchesNetwork =
            selectedNetwork === "all" || plan.network.toUpperCase() === selectedNetwork;
        return matchesSearch && matchesNetwork;
    });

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
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Data Plans</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage data plans from all networks ({plans.length} total)
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImport}
                        accept=".csv"
                        className="hidden"
                    />
                    <Button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isImporting}
                        className="bg-red-600 hover:bg-red-700 text-white"
                    >
                        <Upload className={cn("w-4 h-4 mr-2", isImporting && "animate-pulse")} />
                        {isImporting ? "Importing..." : "Import CSV Data"}
                    </Button>
                </div>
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
                        <SelectItem value="AIRTEL">Airtel</SelectItem>
                        <SelectItem value="GLO">Glo</SelectItem>
                        <SelectItem value="9MOBILE">9mobile</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Plans Table with Scroll */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <table className="w-full">
                        <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/50 z-10">
                            <tr className="border-b border-slate-200 dark:border-slate-800">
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
                                    Cost (Provider)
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
                            {filteredPlans.length > 0 ? (
                                filteredPlans.map((plan) => (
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
                                                {plan.code && (
                                                    <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                                                        {plan.code}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                            {plan.volume}
                                        </td>
                                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                            {plan.validity}
                                        </td>
                                        <td className="p-4 text-sm font-medium text-slate-900 dark:text-white">
                                            ₦{parseFloat((plan.provider_price || 0).toString()).toLocaleString()}
                                        </td>
                                        <td className="p-4 text-sm font-medium text-green-600">
                                            ₦{parseFloat((plan.selling_price || 0).toString()).toLocaleString()}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-medium",
                                                    plan.is_active
                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                )}
                                            >
                                                {plan.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <Button size="sm" variant="outline">
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant={plan.is_active ? "destructive" : "default"}
                                                    onClick={() => togglePlan(plan.id)}
                                                >
                                                    <Power className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-slate-600 dark:text-slate-400">
                                        {plans.length === 0
                                            ? "No data plans found. Click 'Sync from Epins' to fetch plans."
                                            : "No plans match your search criteria."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
