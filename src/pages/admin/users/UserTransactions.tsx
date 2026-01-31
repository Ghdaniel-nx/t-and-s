import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Filter } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { User } from "@/services/auth.service";
import { Transaction } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function UserTransactions() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
    const [filterType, setFilterType] = useState<string>("all");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id]);

    useEffect(() => {
        if (filterType === "all") {
            setFilteredTransactions(transactions);
        } else {
            setFilteredTransactions(transactions.filter((txn) => txn.type === filterType));
        }
    }, [filterType, transactions]);

    const fetchData = async () => {
        try {
            const [userData, txnData] = await Promise.all([
                adminService.getUser(id!),
                adminService.getUserTransactions(id!),
            ]);
            setUser(userData);
            setTransactions(txnData);
            setFilteredTransactions(txnData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch transactions",
            });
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
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => navigate(`/admin/users/${id}`)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        {user?.username}'s Transactions
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        View all transaction history
                    </p>
                </div>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-4">
                <Filter className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="data">Data</SelectItem>
                        <SelectItem value="wallet">Wallet</SelectItem>
                        <SelectItem value="gift">Gift</SelectItem>
                        <SelectItem value="call">Call</SelectItem>
                        <SelectItem value="refund">Refund</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Transactions Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Type
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Description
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
                                            <span
                                                className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-medium capitalize",
                                                    txn.type === "data" &&
                                                    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                                                    txn.type === "wallet" &&
                                                    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                                    txn.type === "gift" &&
                                                    "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
                                                    txn.type === "call" &&
                                                    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
                                                    txn.type === "refund" &&
                                                    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                                                )}
                                            >
                                                {txn.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-slate-900 dark:text-white">
                                            {txn.description}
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
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-600 dark:text-slate-400">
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
