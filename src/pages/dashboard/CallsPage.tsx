import { useState, useEffect } from "react";
import { Phone, Video, Clock, Wifi, PhoneCall, Plus, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { storage, type CallRecord, type User } from "@/lib/storage";
import { cn } from "@/lib/utils";
import ActiveCallUI from "@/components/user/calls/ActiveCallUI";
import StartCallDialog from "@/components/user/calls/StartCallDialog";

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const qualityColors = {
  excellent: "text-emerald-600",
  good: "text-green-600",
  fair: "text-amber-600",
  poor: "text-red-600",
};

export default function CallsPage() {
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [showStartCallDialog, setShowStartCallDialog] = useState(false);
  const [activeCall, setActiveCall] = useState<{
    contact: User;
    type: "voice" | "video";
  } | null>(null);

  useEffect(() => {
    setCalls(storage.getCalls());
  }, []);

  const refreshCalls = () => {
    setCalls(storage.getCalls());
  };

  const handleStartCall = (contact: User, callType: "voice" | "video") => {
    setActiveCall({ contact, type: callType });
  };

  const handleEndCall = (duration: number, dataUsed: number) => {
    if (!activeCall) return;

    const qualities: Array<"excellent" | "good" | "fair" | "poor"> = ["excellent", "good", "fair"];
    const quality = qualities[Math.floor(Math.random() * qualities.length)];

    const callRecord: CallRecord = {
      id: `call_${Date.now()}`,
      contactId: activeCall.contact.id,
      contactName: activeCall.contact.username,
      type: activeCall.type,
      duration,
      dataUsed: Math.round(dataUsed),
      quality,
      createdAt: new Date().toISOString(),
    };

    storage.addCall(callRecord);
    
    // Deduct data from wallet
    const wallet = storage.getWallet();
    wallet.data = Math.max(0, wallet.data - (dataUsed / 1024));
    storage.setWallet(wallet);

    setActiveCall(null);
    refreshCalls();
  };

  const handleCancelCall = () => {
    setActiveCall(null);
  };

  if (activeCall) {
    const streak = storage.getCallStreak(activeCall.contact.id);
    const settings = storage.getUserSettings();
    
    return (
      <ActiveCallUI
        callType={activeCall.type}
        contactName={activeCall.contact.username}
        contactId={activeCall.contact.id}
        contactAvatar={activeCall.contact.avatarUrl}
        currentStreak={streak?.currentStreak || 0}
        onEndCall={handleEndCall}
        onCancel={handleCancelCall}
      />
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Calls</h1>
          <p className="text-muted-foreground">Voice and video call history</p>
        </div>
        <Button onClick={() => setShowStartCallDialog(true)}>
          <Phone className="w-4 h-4" /> Start Call
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="premium-card p-4 text-center">
          <PhoneCall className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{calls.length}</p>
          <p className="text-xs text-muted-foreground">Total Calls</p>
        </div>
        <div className="premium-card p-4 text-center">
          <Clock className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{formatDuration(calls.reduce((acc, c) => acc + c.duration, 0))}</p>
          <p className="text-xs text-muted-foreground">Total Duration</p>
        </div>
        <div className="premium-card p-4 text-center">
          <Video className="w-6 h-6 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{calls.filter(c => c.type === "video").length}</p>
          <p className="text-xs text-muted-foreground">Video Calls</p>
        </div>
        <div className="premium-card p-4 text-center">
          <Wifi className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{(calls.reduce((acc, c) => acc + c.dataUsed, 0) / 1024).toFixed(1)} GB</p>
          <p className="text-xs text-muted-foreground">Data Used</p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Call History</h2>
        {calls.length > 0 ? (
          <div className="premium-card divide-y divide-border">
            {calls.map((call) => (
              <div key={call.id} className="flex items-center gap-4 p-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  call.type === "video" ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600" : "bg-green-100 dark:bg-green-900/30 text-green-600"
                )}>
                  {call.type === "video" ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{call.contactName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(call.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{formatDuration(call.duration)}</p>
                  <p className={cn("text-xs capitalize", qualityColors[call.quality])}>{call.quality}</p>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-xs text-muted-foreground">{call.dataUsed} MB</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="premium-card p-12 text-center">
            <Phone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground mb-1">No calls yet</p>
            <p className="text-sm text-muted-foreground mb-4">Start a call with a friend</p>
            <Button onClick={() => setShowStartCallDialog(true)}><Plus className="w-4 h-4" /> Make Your First Call</Button>
          </div>
        )}
      </div>

      <StartCallDialog open={showStartCallDialog} onOpenChange={setShowStartCallDialog} onStartCall={handleStartCall} />
    </div>
  );
}