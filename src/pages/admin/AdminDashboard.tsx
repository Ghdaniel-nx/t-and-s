import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Activity,
  Wallet,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { adminService, type DashboardStats } from "@/services/admin.service";
import { authService } from "@/services/auth.service";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyAuthAndFetchData = async () => {
      try {
        await authService.getAdminProfile();
        const dashboardStats = await adminService.getDashboardStats();
        setStats(dashboardStats);
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch dashboard data:", err);
        setError(err.message || "Failed to load dashboard");
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch dashboard data.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuthAndFetchData();
  }, [navigate, toast]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <p className="text-slate-600 dark:text-slate-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Overview of your system metrics and performance
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Users */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Users</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {stats?.totalUsers ?? 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* System Wallet Balance */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                System Wallet Balance
              </p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {formatCurrency(stats?.systemWalletBalance ?? 0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        {/* Today's Sales */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Today's Sales</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {formatCurrency(stats?.todaySales ?? 0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        {/* Today's Profit */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Today's Profit</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {formatCurrency(stats?.todayProfit ?? 0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Failed Transactions */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Failed Transactions
              </p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {stats?.failedTransactions ?? 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        {/* Provider Status - Epins */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Provider: Epins
              </p>
              <div className="flex items-center gap-2 mt-2">
                {stats?.providerStatus?.epins?.status === "up" ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-lg font-semibold text-green-600">Online</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-lg font-semibold text-red-600">Offline</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mode: {stats?.providerStatus?.epins?.mode ?? "unknown"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Activity className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>

        {/* Provider Status - VTU Africa */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Provider: VTU Africa
              </p>
              <div className="flex items-center gap-2 mt-2">
                {stats?.providerStatus?.vtu_africa?.status === "up" ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-lg font-semibold text-green-600">Online</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-lg font-semibold text-red-600">Offline</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mode: {stats?.providerStatus?.vtu_africa?.mode ?? "unknown"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Users className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <div className="text-left">
              <p className="font-medium text-slate-900 dark:text-white">Manage Users</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">View and control users</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/users/wallets')}
            className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Wallet className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <div className="text-left">
              <p className="font-medium text-slate-900 dark:text-white">User Wallets</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Manage wallet balances</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/users/transactions')}
            className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <DollarSign className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <div className="text-left">
              <p className="font-medium text-slate-900 dark:text-white">Transactions</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">View all transactions</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}