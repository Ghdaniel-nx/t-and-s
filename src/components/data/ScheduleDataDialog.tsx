import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar, Clock, AlertCircle, Gift, User } from "lucide-react";
import type { DataBundle, ScheduleConfig, User as UserType } from "@/lib/storage";
import { storage } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";

interface ScheduleDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bundle: DataBundle | null;
  onConfirm: (config: ScheduleConfig, recipientId?: string) => void;
}

// Max 5GB/day options
const dailyOptions = [
  { value: 0.5, label: "500MB/day" },
  { value: 1, label: "1GB/day" },
  { value: 2, label: "2GB/day" },
  { value: 3, label: "3GB/day" },
  { value: 5, label: "5GB/day" },
];

export default function ScheduleDataDialog({ 
  open, 
  onOpenChange, 
  bundle, 
  onConfirm 
}: ScheduleDataDialogProps) {
  const [dailyAmount, setDailyAmount] = useState<number>(1);
  const [isGift, setIsGift] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [friends, setFriends] = useState<UserType[]>([]);

  // Load friends when dialog opens
  useMemo(() => {
    if (open) {
      setFriends(storage.getFriends());
      setIsGift(false);
      setSelectedUser(null);
      setSearchQuery("");
    }
  }, [open]);

  // Only show options that divide evenly into the bundle size
  const validOptions = useMemo(() => {
    if (!bundle) return [];
    return dailyOptions.filter(opt => {
      // Check if bundle size can be divided evenly by this option
      const days = bundle.size / opt.value;
      // Must be at least 1 day and must divide evenly (no remainder)
      return days >= 1 && Number.isInteger(days);
    });
  }, [bundle]);

  const totalDays = useMemo(() => {
    if (!bundle || dailyAmount <= 0) return 0;
    return Math.floor(bundle.size / dailyAmount);
  }, [bundle, dailyAmount]);

  const isValidSplit = totalDays >= 1 && (bundle?.size || 0) % dailyAmount === 0;

  const handleConfirm = () => {
    if (!bundle || !isValidSplit) return;
    if (isGift && !selectedUser) return;

    const config: ScheduleConfig = {
      dailyAmount,
      totalDays,
      startDate: new Date().toISOString(),
      remainingDays: totalDays,
    };
    onConfirm(config, isGift ? selectedUser?.id : undefined);
  };

  const filteredFriends = friends.filter(f => 
    f.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!bundle) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Schedule Data Delivery
          </DialogTitle>
          <DialogDescription>
            Split {bundle.name} ({bundle.size}GB) into daily deliveries
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Gift toggle */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
            <Gift className="w-5 h-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">Send as Gift</p>
              <p className="text-xs text-muted-foreground">Schedule data for a friend</p>
            </div>
            <Button 
              variant={isGift ? "default" : "outline"} 
              size="sm"
              onClick={() => setIsGift(!isGift)}
            >
              {isGift ? "On" : "Off"}
            </Button>
          </div>

          {/* Recipient selection for gift */}
          {isGift && (
            <div className="space-y-3">
              <Label>Select Recipient</Label>
              <Input 
                placeholder="Search friends..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="max-h-32 overflow-y-auto border rounded-lg divide-y divide-border">
                {filteredFriends.length > 0 ? (
                  filteredFriends.map((friend) => (
                    <button
                      key={friend.id}
                      onClick={() => setSelectedUser(friend)}
                      className={`w-full flex items-center gap-3 p-3 text-left hover:bg-secondary transition-colors ${
                        selectedUser?.id === friend.id ? 'bg-primary/10' : ''
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        {friend.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="flex-1 text-sm font-medium">{friend.username}</span>
                      {selectedUser?.id === friend.id && <Check className="w-4 h-4 text-primary" />}
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    {friends.length === 0 ? "Add friends first" : "No friends found"}
                  </div>
                )}
              </div>
              {selectedUser && (
                <div className="p-2 rounded-lg bg-primary/10 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  <span className="text-sm">Sending to: <strong>{selectedUser.username}</strong></span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            <Label>Daily Delivery Amount</Label>
            <RadioGroup 
              value={dailyAmount.toString()} 
              onValueChange={(v) => setDailyAmount(parseFloat(v))}
              className="grid grid-cols-2 gap-3"
            >
              {dailyOptions.map((opt) => {
                const days = bundle.size / opt.value;
                const isValid = days >= 1 && Number.isInteger(days);
                
                return (
                  <div key={opt.value} className="relative">
                    <RadioGroupItem
                      value={opt.value.toString()}
                      id={`daily-${opt.value}`}
                      className="peer sr-only"
                      disabled={!isValid}
                    />
                    <Label
                      htmlFor={`daily-${opt.value}`}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all
                        ${isValid 
                          ? "peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-secondary" 
                          : "opacity-40 cursor-not-allowed"}
                      `}
                    >
                      <span className="font-semibold text-foreground">{opt.label}</span>
                      {isValid && (
                        <span className="text-xs text-muted-foreground mt-1">
                          {days} days
                        </span>
                      )}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </div>

          {isValidSplit ? (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-primary mb-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Delivery Schedule</span>
              </div>
              <p className="text-sm text-foreground">
                {dailyAmount >= 1 ? `${dailyAmount}GB` : `${dailyAmount * 1024}MB`} will be delivered daily for{" "}
                <strong>{totalDays} days</strong>
                {isGift && selectedUser && <> to <strong>{selectedUser.username}</strong></>}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Starting today, ending in {totalDays} days
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">
                  This bundle cannot be split evenly with the selected option
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm} 
              disabled={!isValidSplit || (isGift && !selectedUser)} 
              className="flex-1"
            >
              {isGift ? "Schedule Gift" : "Confirm Schedule"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}