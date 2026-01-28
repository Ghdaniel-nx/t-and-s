import { useState, useEffect } from "react";
import { Wifi, Check, AlertCircle, Gift, Calendar, ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { storage, type DataBundle, type WalletBalance, type NetworkProvider, type ScheduleConfig } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import NetworkSelector from "@/components/user/data/NetworkSelector";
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
};

export default function DataPage() {
  const { toast } = useToast();
  const [bundles, setBundles] = useState<DataBundle[]>([]);
  const [wallet, setWallet] = useState<WalletBalance>({ naira: 0, data: 0 });
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkProvider | null>(null);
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
    // Only show standard bundles (remove app-specific)
    const allBundles = storage.getBundles();
    setBundles(allBundles.filter(b => b.category === 'standard'));
    setWallet(storage.getWallet());
    setSelectedNetwork(storage.getSelectedNetwork());
  }, []);

  const handleNetworkSelect = (network: NetworkProvider) => {
    setSelectedNetwork(network);
    storage.setSelectedNetwork(network);
  };

  const handleBackToNetwork = () => {
    setSelectedNetwork(null);
    storage.clearSelectedNetwork();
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
    if (type === 'buy') {
      success = storage.buyData(bundle, selectedNetwork!);
    } else if (type === 'schedule') {
      success = storage.buyData(bundle, selectedNetwork!, !!recipientId, recipientId, scheduleConfig);
    } else if (type === 'gift') {
      success = storage.buyData(bundle, selectedNetwork!, true, recipientId);
    }

    if (success) {
      setWallet(storage.getWallet());
      if (type === 'buy') {
        toast({
          title: "Purchase successful!",
          description: `${bundle.name} (${bundle.size}GB) has been added to your account.`,
        });
      } else if (type === 'schedule') {
        toast({
          title: "Scheduled successfully!",
          description: `${bundle.size}GB will be delivered over ${scheduleConfig?.totalDays} days${recipientId ? ' to your friend' : ''}.`,
        });
      } else if (type === 'gift') {
        toast({
          title: "Gift sent!",
          description: `${bundle.size}GB has been gifted successfully.`,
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

    if (wallet.naira < action.bundle.price) {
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

  const handleScheduleConfirm = (config: ScheduleConfig, recipientId?: string) => {
    if (!scheduleBundle || !selectedNetwork) return;
    requestPurchase({ 
      type: 'schedule', 
      bundle: scheduleBundle, 
      recipientId, 
      scheduleConfig: config 
    });
  };

  const handleGiftConfirm = (recipientId: string) => {
    if (!giftBundle || !selectedNetwork) return;
    requestPurchase({ type: 'gift', bundle: giftBundle, recipientId });
  };

  // Show network selection first
  if (!selectedNetwork) {
    return (
      <div className="max-w-md mx-auto py-12">
        <NetworkSelector onSelect={handleNetworkSelect} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header with balance and network */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleBackToNetwork}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Buy Data</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn("px-2 py-0.5 rounded text-xs font-bold uppercase", networkColors[selectedNetwork])}>
                {selectedNetwork}
              </span>
              <span className="text-sm text-muted-foreground">Network</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary">
          <span className="text-sm text-muted-foreground">Wallet:</span>
          <span className="font-semibold text-foreground">{formatNaira(wallet.naira)}</span>
        </div>
      </div>

      {/* Data Bundles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bundles.map((bundle) => (
          <div key={bundle.id} className="premium-card p-6 flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Wifi className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                {bundle.validity} days
              </span>
            </div>

            <h3 className="text-lg font-semibold text-foreground mb-1">{bundle.name}</h3>
            <p className="text-3xl font-bold text-foreground mb-4">{bundle.size}GB</p>

            <div className="space-y-2 mb-6 flex-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-green-500" />
                <span>~{bundle.voipMinutes} VoIP minutes</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-foreground">{formatNaira(bundle.price)}</span>
                <Button onClick={() => handlePurchase(bundle)} disabled={purchasing === bundle.id} size="sm">
                  {purchasing === bundle.id ? "..." : "Buy Now"}
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setScheduleBundle(bundle)}>
                  <Calendar className="w-3 h-3" /> Schedule
                </Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setGiftBundle(bundle)}>
                  <Gift className="w-3 h-3" /> Gift
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {wallet.naira < 1000 && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Low wallet balance</p>
            <p className="text-sm text-amber-700 dark:text-amber-300">Fund your wallet to purchase data bundles.</p>
          </div>
        </div>
      )}

      {/* Schedule Dialog - now supports gifting too */}
      <ScheduleDataDialog 
        open={!!scheduleBundle} 
        onOpenChange={(open) => !open && setScheduleBundle(null)} 
        bundle={scheduleBundle} 
        onConfirm={handleScheduleConfirm} 
      />
      
      {/* Instant Gift Dialog */}
      <GiftDataDialog 
        open={!!giftBundle} 
        onOpenChange={(open) => !open && setGiftBundle(null)} 
        bundle={giftBundle} 
        onConfirm={handleGiftConfirm} 
      />

      {/* PIN Verification Dialog */}
      <Dialog open={showPinDialog} onOpenChange={(open) => {
        if (!open) {
          setShowPinDialog(false);
          setPinValue("");
          setPendingAction(null);
        }
      }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Enter Buy Data PIN
            </DialogTitle>
            <DialogDescription>
              Enter your 4-digit PIN to confirm this purchase
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <Input 
              type="password" 
              maxLength={4} 
              placeholder="••••" 
              value={pinValue} 
              onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ''))} 
              className="text-center text-2xl tracking-widest"
              onKeyDown={(e) => e.key === 'Enter' && handlePinSubmit()}
            />
            <Button onClick={handlePinSubmit} className="w-full" disabled={pinValue.length !== 4}>
              Confirm Purchase
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}