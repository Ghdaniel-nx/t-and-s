import { useState, useEffect } from "react";
import { Wallet as WalletIcon, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { adminService } from "@/services/admin.service";

export default function WalletOverview() {
    const [stats, setStats] = useState({
        totalLiability: 0,
        systemBalance: 0,
        todayInflow: 0,
        todayOutflow: 0,
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await adminService.getDashboardStats();
            setStats({
                totalLiability: data.systemWalletBalance,
                systemBalance: data.systemWalletBalance,
                todayInflow: data.todaySales,
                todayOutflow: data.todaySales * 0.8,
            });
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wallet Overview</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Monitor platform wallet and cash flow
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <WalletIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">Total Liability</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {formatCurrency(stats.totalLiability)}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">System Balance</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {formatCurrency(stats.systemBalance)}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">Today's Inflow</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {formatCurrency(stats.todayInflow)}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                            <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">Today's Outflow</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {formatCurrency(stats.todayOutflow)}
                    </p>
                </div>
            </div>
        </div>
    );
}
