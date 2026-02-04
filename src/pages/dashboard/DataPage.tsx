import { useState, useEffect } from "react";
import { Wifi, Check, AlertCircle, Gift, Calendar, Lock } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { storage, type DataBundle, type WalletBalance, type NetworkProvider, type ScheduleConfig } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { userService } from "@/services/user.service";
import { walletService } from "@/services/wallet.service";
import { useAuth } from "@/hooks/useAuth";
import ScheduleDataDialog from "@/components/user/data/ScheduleDataDialog";
import GiftDataDialog from "@/components/user/data/GiftDataDialog";

function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

const networkColors: Record<NetworkProvider, string> = {
  mtn: "bg-yellow-400 text-yellow-900",
  airtel: "bg-red-600 text-white",
  glo: "bg-green-600 text-white",
  "9mobile": "bg-emerald-900 text-white",
};

export default function DataPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [bundles, setBundles] = useState<DataBundle[]>([]);
  const [wallet, setWallet] = useState<WalletBalance>({ naira: 0, data: 0 });
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkProvider>('mtn');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [scheduleBundle, setScheduleBundle] = useState<DataBundle | null>(null);
  const [giftBundle, setGiftBundle] = useState<DataBundle | null>(null);

  // PIN verification states
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    type: 'buy' | 'schedule' | 'gift';
    bundle: DataBundle;
    recipientId?: string;
    scheduleConfig?: ScheduleConfig;
  } | null>(null);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const balance = await walletService.getBalance();
        setWallet(balance);
      } catch (error) {
        console.error("Failed to load balance:", error);
        setWallet(storage.getWallet());
      }
    };
    fetchBalance();

    const storedNetwork = storage.getSelectedNetwork();
    if (storedNetwork) {
      setSelectedNetwork(storedNetwork);
    }
  }, []);

  useEffect(() => {
    const fetchPlans = async () => {
      setIsLoading(true);
      try {
        const plansData = await userService.getPlansByNetwork(selectedNetwork);
        setBundles(plansData);
      } catch (error) {
        console.error(`Failed to load ${selectedNetwork} plans:`, error);
        toast({
          title: "Network Error",
          description: `Failed to load ${selectedNetwork} data plans from server.`,
          variant: "destructive",
        });
        // Fallback to local storage for standard bundles of this network
        const allBundles = storage.getBundles();
        setBundles(allBundles.filter(b => b.network === selectedNetwork && b.category === 'standard'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlans();
  }, [selectedNetwork]);

  const handleNetworkSelect = (network: string) => {
    const provider = network as NetworkProvider;
    setSelectedNetwork(provider);
    setSelectedType('all'); // Reset category when network changes
    storage.setSelectedNetwork(provider);
  };

  // Helper to get unique types for a network
  const getNetworkTypes = (network: string) => {
    const networkBundles = bundles.filter(b => (b as any).network?.toLowerCase() === network.toLowerCase());
    const types = Array.from(new Set(networkBundles.map(b => (b as any).type).filter(Boolean)));
    return ['all', ...types];
  };

  // Check if user has a Buy Data PIN set
  const checkPinRequired = (): boolean => {
    const settings = storage.getUserSettings();
    return !!settings.buyDataPin;
  };

  // Verify PIN
  const verifyPin = (): boolean => {
    const settings = storage.getUserSettings();
    return settings.buyDataPin === pinValue;
  };

  // Execute pending purchase after PIN verification
  const executePendingAction = async () => {
    if (!pendingAction) return;

    const { type, bundle, recipientId, scheduleConfig } = pendingAction;

    setPurchasing(bundle.id);
    await new Promise(resolve => setTimeout(resolve, 1500));

    let success = false;
    try {
      if (type === 'buy') {
        const response = await userService.purchaseData({
          network: selectedNetwork!,
          plan_id: parseInt(bundle.id),
          phone: user?.username || '' // Assuming username is phone or using a field
        });
        success = response.status === 'success';
      } else {
        // Gifting and scheduling might still need simulation or separate endpoints
        success = storage.buyData(bundle, selectedNetwork!, !!recipientId, recipientId, scheduleConfig);
      }
    } catch (error) {
      console.error("Purchase error:", error);
      success = false;
    }

    if (success) {
      const balance = await walletService.getBalance();
      setWallet(balance);
      if (type === 'buy') {
        toast({
          title: "Purchase successful!",
          description: `${bundle.name} (${(bundle as any).volume || bundle.size}) has been added to your account.`,
        });
      } else if (type === 'schedule') {
        toast({
          title: "Scheduled successfully!",
          description: `${(bundle as any).volume || bundle.size} will be delivered over ${scheduleConfig?.totalDays} days${recipientId ? ' to your friend' : ''}.`,
        });
      } else if (type === 'gift') {
        toast({
          title: "Gift sent!",
          description: `${(bundle as any).volume || bundle.size} has been gifted successfully.`,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Purchase failed",
        description: "Something went wrong. Please try again.",
      });
    }

    setPurchasing(null);
    setPendingAction(null);
    setShowPinDialog(false);
    setPinValue("");
    setScheduleBundle(null);
    setGiftBundle(null);
  };

  // Request PIN verification before purchase
  const requestPurchase = (action: typeof pendingAction) => {
    if (!action) return;

    // Use selling_price for matching schema
    const price = (action.bundle as any).selling_price || action.bundle.price;

    if (wallet.naira < price) {
      toast({
        variant: "destructive",
        title: "Insufficient balance",
        description: "Please fund your wallet to purchase this bundle.",
      });
      return;
    }

    if (checkPinRequired()) {
      setPendingAction(action);
      setShowPinDialog(true);
    } else {
      toast({
        variant: "destructive",
        title: "PIN Required",
        description: "Please set a Buy Data PIN in Settings to secure your purchases.",
      });
      return;
    }
  };

  const handlePinSubmit = () => {
    if (verifyPin()) {
      executePendingAction();
    } else {
      toast({
        variant: "destructive",
        title: "Invalid PIN",
        description: "The PIN you entered is incorrect.",
      });
      setPinValue("");
    }
  };

  const handlePurchase = (bundle: DataBundle) => {
    if (!selectedNetwork) return;
    requestPurchase({ type: 'buy', bundle });
  };

  const handleScheduleConfirm = async (phoneNumber: string, scheduledFor: Date) => {
    if (!scheduleBundle) return;

    setIsLoading(true);
    try {
      await userService.scheduleData({
        plan_id: parseInt(scheduleBundle.id),
        phone_number: phoneNumber,
        scheduled_for: format(scheduledFor, 'yyyy-MM-dd HH:mm:ss')
      });

      toast({
        title: "Data scheduled successfully",
        description: `${scheduleBundle.name} purchase scheduled for ${format(scheduledFor, 'PPP p')} for ${phoneNumber}.`,
      });
      setScheduleBundle(null);
    } catch (error: any) {
      console.error("Scheduling error:", error);
      toast({
        variant: "destructive",
        title: "Scheduling failed",
        description: error.response?.data?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGiftConfirm = (recipientId: string) => {
    if (!giftBundle || !selectedNetwork) return;
    requestPurchase({ type: 'gift', bundle: giftBundle, recipientId });
  };

  const filteredBundles = bundles.filter(b => {
    const networkMatch = (b as any).network?.toLowerCase() === selectedNetwork.toLowerCase();
    const typeMatch = selectedType === 'all' || (b as any).type === selectedType;
    return networkMatch && typeMatch;
  });

  const availableTypes = getNetworkTypes(selectedNetwork);

  return (
    <div className="space-y-8 pb-20 lg:pb-0 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-foreground">Top Up Data</h1>
          <p className="text-muted-foreground font-medium">Fast, reliable data bundles at your fingertips.</p>
        </div>
        <div className="premium-card px-6 py-4 flex items-center gap-4 bg-secondary/30 backdrop-blur-sm border-primary/10">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Wifi className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Wallet Balance</p>
            <p className="text-xl font-black text-foreground leading-none">{formatNaira(wallet.naira)}</p>
          </div>
        </div>
      </div>

      {/* Compact Network Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'mtn', name: 'MTN', color: 'bg-yellow-400', textColor: 'text-yellow-900', shadow: 'shadow-yellow-500/20' },
          { id: 'airtel', name: 'Airtel', color: 'bg-red-600', textColor: 'text-white', shadow: 'shadow-red-600/20' },
          { id: 'glo', name: 'Glo', color: 'bg-green-600', textColor: 'text-white', shadow: 'shadow-green-600/20' },
          { id: '9mobile', name: '9Mobile', color: 'bg-emerald-900', textColor: 'text-white', shadow: 'shadow-emerald-900/20' },
        ].map((net) => (
          <button
            key={net.id}
            onClick={() => handleNetworkSelect(net.id)}
            className={cn(
              "group relative overflow-hidden py-3 px-4 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 border-2",
              selectedNetwork === net.id
                ? `${net.color} ${net.textColor} ${net.shadow} border-transparent`
                : "bg-secondary/40 text-foreground hover:bg-secondary border-transparent hover:border-primary/10"
            )}
          >
            <div className="relative z-10 flex items-center justify-center gap-2">
              <span className="text-sm font-black italic tracking-tighter uppercase">{net.name}</span>
              {selectedNetwork === net.id && (
                <Check className="w-3 h-3" />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Data Bundles Grid */}
      <div className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 transition-opacity duration-300",
        isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
      )}>
        {isLoading ? (
          // Simple loading skeletons
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="premium-card h-80 animate-pulse bg-secondary/20 border-2 border-border/10" />
          ))
        ) : (
          filteredBundles.map((bundle) => (
            <div
              key={bundle.id}
              className={cn(
                "premium-card group hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 p-0 overflow-hidden flex flex-col border-2",
                selectedNetwork === 'mtn' ? 'hover:border-yellow-400/50' :
                  selectedNetwork === 'airtel' ? 'hover:border-red-600/50' :
                    selectedNetwork === 'glo' ? 'hover:border-green-600/50' : 'hover:border-emerald-900/50'
              )}
            >
              <div className="p-6 flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner",
                    selectedNetwork === 'mtn' ? 'bg-yellow-400/10 text-yellow-600' :
                      selectedNetwork === 'airtel' ? 'bg-red-600/10 text-red-600' :
                        selectedNetwork === 'glo' ? 'bg-green-600/10 text-green-600' : 'bg-emerald-900/10 text-emerald-900'
                  )}>
                    <Wifi className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-tighter bg-secondary px-3 py-1 rounded-full border border-border/50">
                    {typeof bundle.validity === 'string' && bundle.validity.includes('day')
                      ? bundle.validity
                      : `${bundle.validity} days`}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-tight">{bundle.name}</h3>
                  <p className="text-4xl font-black text-foreground tracking-tighter">{(bundle as any).volume || bundle.size}</p>
                </div>

                <div className="flex items-center gap-2 py-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-background bg-secondary flex items-center justify-center overflow-hidden">
                        <Check className="w-3 h-3 text-green-500" />
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase italic px-2 py-0.5 rounded bg-secondary/50">High Speed 4G/5G</span>
                </div>
              </div>

              <div className="p-6 bg-secondary/20 border-t border-border/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Price</p>
                    <p className="text-2xl font-black text-foreground">{formatNaira((bundle as any).selling_price || bundle.price)}</p>
                  </div>
                  <Button
                    onClick={() => handlePurchase(bundle)}
                    disabled={purchasing === bundle.id}
                    className={cn(
                      "px-8 rounded-xl font-black uppercase tracking-tight shadow-lg transition-transform active:scale-95",
                      selectedNetwork === 'mtn' ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-500 shadow-yellow-500/20' :
                        selectedNetwork === 'airtel' ? 'bg-red-600 text-white hover:bg-red-700 shadow-red-600/20' :
                          selectedNetwork === 'glo' ? 'bg-green-600 text-white hover:bg-green-700 shadow-green-600/20' :
                            'bg-emerald-900 text-white hover:bg-emerald-950 shadow-emerald-900/20'
                    )}
                  >
                    {purchasing === bundle.id ? "..." : "Get Now"}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1 text-[10px] font-black uppercase hover:bg-primary/5 rounded-lg border border-border/30" onClick={() => setScheduleBundle(bundle)}>
                    <Calendar className="w-3 h-3 mr-1.5" /> Schedule
                  </Button>
                  <Button variant="ghost" size="sm" className="flex-1 text-[10px] font-black uppercase hover:bg-primary/5 rounded-lg border border-border/30" onClick={() => setGiftBundle(bundle)}>
                    <Gift className="w-3 h-3 mr-1.5" /> Gift Data
                  </Button>
                </div>
              </div>
            </div>
          )))}

        {filteredBundles.length === 0 && (
          <div className="col-span-full py-24 text-center premium-card bg-secondary/10 border-dashed border-2">
            <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Wifi className="w-10 h-10 text-muted-foreground/30" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No Bundles Found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto">We couldn't find any bundles for this network currently.</p>
          </div>
        )}
      </div>

      {wallet.naira < 1000 && (
        <div className="premium-card bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/50 p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h4 className="text-sm font-black text-amber-800 dark:text-amber-200 uppercase tracking-wider mb-1">Low Balance Alert</h4>
            <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">Your wallet balance is below ₦1,000. Consider topping up to avoid service interruption.</p>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <ScheduleDataDialog
        open={!!scheduleBundle}
        onOpenChange={(open) => !open && setScheduleBundle(null)}
        bundle={scheduleBundle}
        onConfirm={handleScheduleConfirm}
      />

      <GiftDataDialog
        open={!!giftBundle}
        onOpenChange={(open) => !open && setGiftBundle(null)}
        bundle={giftBundle}
        onConfirm={handleGiftConfirm}
      />

      <Dialog open={showPinDialog} onOpenChange={(open) => {
        if (!open) {
          setShowPinDialog(false);
          setPinValue("");
          setPendingAction(null);
        }
      }}>
        <DialogContent className="sm:max-w-sm rounded-3xl p-8">
          <DialogHeader className="space-y-3">
            <div className="w-14 h-14 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-2">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-black text-center tracking-tight">
              Authorize Purchase
            </DialogTitle>
            <DialogDescription className="text-center font-medium">
              Enter your secure 4-digit PIN to complete the transaction.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <Input
              type="password"
              autoFocus
              maxLength={4}
              placeholder="••••"
              value={pinValue}
              onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ''))}
              className="text-center text-4xl font-black tracking-[1em] h-16 bg-secondary border-none rounded-2xl"
              onKeyDown={(e) => e.key === 'Enter' && handlePinSubmit()}
            />
            <Button onClick={handlePinSubmit} className="w-full h-14 rounded-2xl text-lg font-black uppercase tracking-wider shadow-lg shadow-primary/20" disabled={pinValue.length !== 4}>
              Confirm Transaction
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}