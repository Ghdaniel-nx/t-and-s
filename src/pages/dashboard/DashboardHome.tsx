import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wifi,
  Wallet,
  ArrowUpRight,
  Phone,
  Users,
  Zap,
  Crown,
  TrendingUp,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/components/user/TierBadge";
import { useAuth } from "@/hooks/useAuth";
import { storage, type Transaction, type WalletBalance } from "@/lib/storage";
import { walletService } from "@/services/wallet.service";
import { cn } from "@/lib/utils";

function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatData(gb: number): string {
  if (gb >= 1) {
    return `${gb.toFixed(1)} GB`;
  }
  return `${(gb * 1024).toFixed(0)} MB`;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<WalletBalance>({ naira: 0, data: 0 });
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    // Hybrid Strategy: Load from storage first (instant), then update from API
    setWallet(storage.getWallet());
    setTransactions(storage.getTransactions().slice(0, 5));

    const fetchWallet = async () => {
      try {
        const balance = await walletService.getBalance();
        setWallet(balance);
        // Optimize: Update local storage with fresh data for next reload
        // storage.setWallet(balance); 
      } catch (error) {
        console.error("Failed to fetch wallet balance:", error);
      }
    };

    fetchWallet();
  }, []);

  if (!user) return null;

  const quickActions = [
    { icon: Wifi, label: "Buy Data", href: "/dashboard/data", color: "bg-blue-500" },
    { icon: Phone, label: "Start Call", href: "/dashboard/calls", color: "bg-green-500" },
    { icon: Users, label: "Data Pool", href: "/dashboard/data", color: "bg-purple-500" },
    { icon: Wallet, label: "Fund Wallet", href: "/dashboard/wallet", color: "bg-amber-500" },
  ];

  return (
    <div className="space-y-8 pb-20 lg:pb-0">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user.username}
          </h1>
          <p className="text-muted-foreground">
            Here's your connectivity overview
          </p>
        </div>
        <TierBadge tier={user.tier} size="lg" />
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Data Balance */}
        <div className="premium-card p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Wifi className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
              Data Balance
            </span>
          </div>
          <p className="text-3xl font-bold mb-1">
            {formatData(wallet.data)}
          </p>
          <p className="text-sm text-white/70">
            Valid for 30 days
          </p>
        </div>

        {/* Wallet Balance */}
        <div className="premium-card p-6 bg-gradient-to-br from-amber-500 to-amber-600 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
              Wallet Balance
            </span>
          </div>
          <p className="text-3xl font-bold mb-1">
            {formatNaira(wallet.naira)}
          </p>
          <Link
            to="/dashboard/wallet"
            className="text-sm text-white/70 hover:text-white inline-flex items-center gap-1"
          >
            Fund wallet <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.href}
              className="premium-card p-4 flex flex-col items-center gap-3 text-center group"
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center text-white transition-transform group-hover:scale-110",
                action.color
              )}>
                <action.icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-medium text-foreground">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Tier upgrade prompt (only for non-executive) */}
      {user.tier !== "executive" && (
        <div className="premium-card p-6 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <Crown className="w-7 h-7 text-amber-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1">
                Upgrade Your Experience
              </h3>
              <p className="text-sm text-primary-foreground/70">
                Get priority routing, better call quality, and exclusive features.
              </p>
            </div>
            <Button asChild variant="premium" className="shrink-0">
              <Link to="/dashboard/settings">
                <Zap className="w-4 h-4" />
                Upgrade Tier
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
          <Link
            to="/dashboard/wallet"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            View all
          </Link>
        </div>

        {transactions.length > 0 ? (
          <div className="premium-card divide-y divide-border">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center gap-4 p-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  tx.type === "data" ? "bg-blue-100 text-blue-600" :
                    tx.type === "wallet" ? "bg-green-100 text-green-600" :
                      tx.type === "call" ? "bg-purple-100 text-purple-600" :
                        "bg-muted text-muted-foreground"
                )}>
                  {tx.type === "data" ? <Wifi className="w-5 h-5" /> :
                    tx.type === "wallet" ? <TrendingUp className="w-5 h-5" /> :
                      tx.type === "call" ? <Phone className="w-5 h-5" /> :
                        <Wallet className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tx.description}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTime(tx.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-sm font-semibold",
                    tx.type === "wallet" ? "text-success" : "text-foreground"
                  )}>
                    {tx.type === "wallet" ? "+" : "-"}{formatNaira(tx.amount)}
                  </p>
                  <p className={cn(
                    "text-xs capitalize",
                    tx.status === "completed" ? "text-success" :
                      tx.status === "pending" ? "text-warning" :
                        "text-destructive"
                  )}>
                    {tx.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="premium-card p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No activity yet</p>
            <p className="text-sm text-muted-foreground/70">
              Start by funding your wallet or buying data
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
