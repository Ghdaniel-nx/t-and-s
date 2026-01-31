import { useState, useEffect } from "react";
import { Search, Filter, RefreshCw, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { Transaction } from "@/lib/storage";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function AllTransactions() {
    const { toast } = useToast();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const data = await adminService.getAllTransactions();
            setTransactions(data);
        } catch (error) {
            console.error("Failed to fetch transactions:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const filteredTransactions = transactions.filter((txn) => {
        const matchesSearch =
            txn.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            txn.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "all" || txn.status === statusFilter;
        return matchesSearch && matchesStatus;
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">All Transactions</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Monitor all platform transactions
                    </p>
                </div>
                <Button onClick={fetchTransactions}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                        type="text"
                        placeholder="Search by reference or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Reference
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Type
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Amount
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Status
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Date
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map((txn) => (
                                    <tr
                                        key={txn.id}
                                        className="border-b border-slate-200 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                    >
                                        <td className="p-4">
                                            <span className="font-mono text-sm text-slate-900 dark:text-white">
                                                {txn.reference}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className="capitalize text-sm text-slate-600 dark:text-slate-400">
                                                {txn.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm font-medium text-slate-900 dark:text-white">
                                            {formatCurrency(txn.amount)}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-medium capitalize",
                                                    txn.status === "completed" &&
                                                    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                                    txn.status === "pending" &&
                                                    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                                                    txn.status === "failed" &&
                                                    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                )}
                                            >
                                                {txn.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                            {formatDate(txn.createdAt)}
                                        </td>
                                        <td className="p-4">
                                            <Button size="sm" variant="outline">
                                                View
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-600 dark:text-slate-400">
                                        No transactions found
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
