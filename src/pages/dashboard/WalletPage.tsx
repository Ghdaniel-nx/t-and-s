import * as React from "react";
import {
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  Clock,
  Wifi,
  Phone,
  CreditCard,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { storage, type Transaction, type WalletBalance } from "@/lib/storage";
import { walletService } from "@/services/wallet.service"; // Import service
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

export default function WalletPage() {
  const { toast } = useToast();
  const [wallet, setWallet] = React.useState<WalletBalance>({ naira: 0, data: 0 });
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [showFundDialog, setShowFundDialog] = React.useState(false);
  const [fundAmount, setFundAmount] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [filter, setFilter] = React.useState<string>("all");

  React.useEffect(() => {
    // Hybrid Strategy: Initial load from storage
    setWallet(storage.getWallet());
    setTransactions(storage.getTransactions());

    // Async fetch from backend
    const fetchWallet = async () => {
      try {
        const balance = await walletService.getBalance();
        setWallet(balance);
      } catch (error) {
        console.error("Failed to fetch wallet balance:", error);
      }
    };

    fetchWallet();
  }, []);

  const filteredTransactions = filter === "all"
    ? transactions
    : transactions.filter(tx => tx.type === filter);

  const handleFund = async () => {
    const amount = parseFloat(fundAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid amount",
        description: "Please enter a valid amount to fund.",
      });
      return;
    }

    setIsLoading(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    storage.fundWallet(amount);
    setWallet(storage.getWallet());
    setTransactions(storage.getTransactions());

    toast({
      title: "Wallet funded!",
      description: `${formatNaira(amount)} has been added to your wallet.`,
    });

    setIsLoading(false);
    setShowFundDialog(false);
    setFundAmount("");
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "data": return Wifi;
      case "wallet": return ArrowDownLeft;
      case "call": return Phone;
      default: return Wallet;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "data": return "bg-blue-100 text-blue-600";
      case "wallet": return "bg-green-100 text-green-600";
      case "call": return "bg-purple-100 text-purple-600";
      case "refund": return "bg-amber-100 text-amber-600";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Wallet</h1>
          <p className="text-muted-foreground">Manage your funds and transactions</p>
        </div>
        <Button onClick={() => setShowFundDialog(true)}>
          <Plus className="w-4 h-4" />
          Fund Wallet
        </Button>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Wallet Balance Card */}
        <div className="premium-card p-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <ArrowUpRight className="w-5 h-5 text-white/50" />
          </div>
          <p className="text-sm text-primary-foreground/70 mb-1">Wallet Balance</p>
          <p className="text-3xl font-bold">{formatNaira(wallet.naira)}</p>
          {wallet.virtualAccount && (
            <div className="mt-4">
              <p className="text-sm text-primary-foreground/70">Bank Name: {wallet.virtualAccount.bank_name}</p>
              <p className="text-sm text-primary-foreground/70">Account Number: {wallet.virtualAccount.account_number}</p>
            </div>
          )}
        </div>

        <div className="premium-card p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Wifi className="w-6 h-6" />
            </div>
            <ArrowUpRight className="w-5 h-5 text-white/50" />
          </div>
          <p className="text-sm text-white/70 mb-1">Data Balance</p>
          <p className="text-3xl font-bold">{wallet.data ? wallet.data.toFixed(2) : "0.00"} GB</p>
        </div>
      </div>

      {/* Transaction history */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold text-foreground">Transaction History</h2>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            {["all", "wallet", "data", "call"].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                  filter === type
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                )}
              >
                {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h2 className="text-lg font-semibold text-foreground">Transaction History</h2>
          {filteredTransactions.length > 0 ? (
            <div className="premium-card divide-y divide-border">
              {filteredTransactions.map((tx) => {
                const Icon = getTransactionIcon(tx.type);
                const colorClass = getTransactionColor(tx.type);

                return (
                  <div key={tx.id} className="flex items-center gap-4 p-4">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", colorClass)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {tx.description}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(tx.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-sm font-semibold",
                        tx.type === "wallet" || tx.type === "refund" ? "text-success" : "text-foreground"
                      )}>
                        {tx.type === "wallet" || tx.type === "refund" ? "+" : "-"}{formatNaira(tx.amount)}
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
                );
              })}
            </div>
          ) : (
            <div className="premium-card p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-medium text-foreground mb-1">No transactions yet</p>
              <p className="text-sm text-muted-foreground">
                Fund your wallet to get started
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Fund Wallet Dialog */}
      <Dialog open={showFundDialog} onOpenChange={setShowFundDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Fund Wallet</DialogTitle>
            <DialogDescription>
              Add money to your wallet to purchase data and make calls.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="bank" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="bank" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Bank Transfer
              </TabsTrigger>
              <TabsTrigger value="card" className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Card
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bank" className="mt-4 space-y-4">
              <div className="p-4 rounded-xl bg-secondary">
                <p className="text-sm text-muted-foreground mb-2">Transfer to:</p>
                <p className="font-mono text-lg font-bold text-foreground">0123456789</p>
                <p className="text-sm text-foreground">T&S Data - GTBank</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Your wallet will be credited automatically after transfer confirmation.
              </p>
            </TabsContent>

            <TabsContent value="card" className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label>Amount (₦)</Label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setFundAmount(amount.toString())}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                      fundAmount === amount.toString()
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {formatNaira(amount)}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleFund}
                disabled={isLoading || !fundAmount}
                className="w-full"
              >
                {isLoading ? "Processing..." : `Fund ${fundAmount ? formatNaira(parseFloat(fundAmount)) : "Wallet"}`}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
