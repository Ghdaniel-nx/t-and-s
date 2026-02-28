import { useState, useEffect } from "react";
import { Shield, Wifi, Crown, Check, Zap, Star, Lock, Moon, Sun, Camera, Bell, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { TierBadge } from "@/components/user/TierBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { storage, type UserTier, type UserSettings, type Notification } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn, formatUsername } from "@/lib/utils";
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from "@/services/notification.service";

const tiers: { tier: UserTier; name: string; icon: typeof Shield; requirement: string }[] = [
  { tier: "essential", name: "Essential", icon: Shield, requirement: "Default tier" },
  { tier: "pro", name: "Pro", icon: Zap, requirement: "3+ purchases of 5GB+, total ≥10GB" },
  { tier: "elite", name: "Elite", icon: Star, requirement: "2+ purchases of 15GB+, total ≥30GB" },
  { tier: "executive", name: "Executive", icon: Crown, requirement: "50GB single purchase or 80GB+ total" },
];

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState<UserSettings>({ isDarkMode: false });
  const [showPinDialog, setShowPinDialog] = useState<'transaction' | 'buydata' | null>(null);
  const [pinValue, setPinValue] = useState("");
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const s = storage.getUserSettings();
    setSettings(s);
    fetchNotifications()
      .then((items) => setNotifications(items))
      .catch(() => setNotifications([]));
    // Apply dark mode
    if (s.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  if (!user) return null;

  const handleDarkModeToggle = (checked: boolean) => {
    setSettings(prev => ({ ...prev, isDarkMode: checked }));
    storage.setUserSettings({ isDarkMode: checked });
    if (checked) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSetPin = () => {
    if (pinValue.length !== 4 || !/^\d{4}$/.test(pinValue)) {
      toast({ variant: "destructive", title: "Invalid PIN", description: "PIN must be 4 digits" });
      return;
    }
    if (showPinDialog === 'transaction') {
      storage.setUserSettings({ transactionPin: pinValue });
      setSettings(prev => ({ ...prev, transactionPin: pinValue }));
    } else {
      storage.setUserSettings({ buyDataPin: pinValue });
      setSettings(prev => ({ ...prev, buyDataPin: pinValue }));
    }
    toast({ title: "PIN set successfully!" });
    setShowPinDialog(null);
    setPinValue("");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append('photo', file);

      try {
        const response = await api.post("/v1/auth/update-profile-photo", formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (response.data.status === 'success') {
          const photoUrl = response.data.avatar_url;
          storage.setUserSettings({ profilePhoto: photoUrl });

          // Also update the user object itself for global consistency
          const currentUser = storage.getUser();
          if (currentUser) {
            storage.setUser({ ...currentUser, avatarUrl: photoUrl });
          }

          setSettings(prev => ({ ...prev, profilePhoto: photoUrl }));
          toast({ title: "Profile photo updated!" });
          refreshUser();
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: error.response?.data?.message || "Could not upload photo"
        });
      }
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead()
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        toast({ title: "All notifications marked as read" });
      })
      .catch(() => {
        toast({ variant: "destructive", title: "Could not mark notifications as read" });
      });
  };

  const handleMarkRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
    markNotificationRead(notifId).catch(() => {
      // ignore for now; optimistic update
    });
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6 pb-20 lg:pb-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile Photo & Info */}
      <div className="premium-card p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            {(settings.profilePhoto || user.avatarUrl) ? (
              <img src={settings.profilePhoto || user.avatarUrl} alt="Profile" className="w-16 h-16 rounded-full object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-foreground">
                {user.username.startsWith('ts.') ? user.username.charAt(3).toUpperCase() : user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center cursor-pointer">
              <Camera className="w-4 h-4 text-primary-foreground" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          <div>
            <p className="font-semibold text-foreground">{formatUsername(user.username)}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <TierBadge tier={user.tier} size="sm" className="mt-1" />
          </div>
        </div>
      </div>

      {/* Tier Info (Auto-calculated) */}
      <div className="premium-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Your Tier</p>
            <TierBadge tier={user.tier} size="lg" />
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Tier is calculated automatically</p>
            <p className="text-xs text-muted-foreground">based on your purchase behavior</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {tiers.map((t, i) => (
            <div key={t.tier} className={cn(
              "p-3 rounded-lg border text-xs",
              t.tier === user.tier ? "border-primary bg-primary/5" : "border-border"
            )}>
              <div className="flex items-center gap-2 mb-1">
                <TierBadge tier={t.tier} size="sm" />
                {t.tier === user.tier && <Check className="w-3 h-3 text-primary" />}
              </div>
              <p className="text-muted-foreground">{t.requirement}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Security Settings */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Security</h2>
        <div className="premium-card divide-y divide-border">
          <button onClick={() => setShowPinDialog('transaction')} className="w-full flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors text-left">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <Lock className="w-5 h-5 text-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Transaction PIN</p>
              <p className="text-xs text-muted-foreground">{settings.transactionPin ? "PIN set" : "Not set"}</p>
            </div>
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Preferences</h2>
        <div className="premium-card">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                {settings.isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark theme</p>
              </div>
            </div>
            <Switch checked={settings.isDarkMode} onCheckedChange={handleDarkModeToggle} />
          </div>
        </div>
      </div>

      {/* PIN Dialog */}
      <Dialog open={!!showPinDialog} onOpenChange={() => { setShowPinDialog(null); setPinValue(""); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{settings[showPinDialog === 'transaction' ? 'transactionPin' : 'buyDataPin'] ? 'Update' : 'Set'} {showPinDialog === 'transaction' ? 'Transaction' : 'Buy Data'} PIN</DialogTitle>
            <DialogDescription>Enter a 4-digit PIN</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <Input type="password" maxLength={4} placeholder="••••" value={pinValue} onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ''))} className="text-center text-2xl tracking-widest" />
            <Button onClick={handleSetPin} className="w-full">{settings[showPinDialog === 'transaction' ? 'transactionPin' : 'buyDataPin'] ? 'Update' : 'Set'} PIN</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}