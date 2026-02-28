import { useState, useEffect } from "react";
import { MessageSquare, Video, Clock, Wifi, PhoneCall, Plus, Flame, Phone, Lock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storage, type CallRecord, type User } from "@/lib/storage";
import { cn } from "@/lib/utils";
import ActiveCallUI from "@/components/user/calls/ActiveCallUI";
import StartCallDialog from "@/components/user/calls/StartCallDialog";
import api from "@/lib/api";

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
  const [showVoiceChatModal, setShowVoiceChatModal] = useState(false);
  const [showStartChatModal, setShowStartChatModal] = useState(false);
  const [activeCall, setActiveCall] = useState<{
    contact: User;
    type: "voice" | "video";
  } | null>(null);
  const [hasFriends, setHasFriends] = useState<boolean | null>(null);

  useEffect(() => {
    setCalls(storage.getCalls());
    api.get('/v1/chat/friends')
      .then(res => setHasFriends(res.data.length > 0))
      .catch(() => setHasFriends(false));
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
          <h1 className="text-2xl font-bold text-foreground">Messaging</h1>
          <p className="text-muted-foreground">Message and communication history</p>
        </div>
        <Button onClick={() => setShowVoiceChatModal(true)}>
          <Phone className="w-4 h-4 mr-2" /> Voice Chat
        </Button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Messages</h2>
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
        {hasFriends === true ? (
          /* Chat interface for users with connections */
          <div className="premium-card flex flex-col" style={{ minHeight: '60vh' }}>
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">T&S Messaging</p>
                <p className="text-xs text-emerald-500 flex items-center gap-1"><Lock className="w-3 h-3" /> End-to-End Encrypted</p>
              </div>
            </div>
            {/* Chat area */}
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
                <MessageSquare className="w-8 h-8 text-primary" />
              </div>
              <p className="text-lg font-semibold text-foreground">Your messages are private</p>
              <p className="text-sm text-muted-foreground max-w-xs">All chats are end-to-end encrypted. Only you and your connection can read them.</p>
              <Button onClick={() => setShowStartChatModal(true)} className="mt-2">
                <Plus className="w-4 h-4 mr-2" /> New Chat
              </Button>
            </div>
          </div>
        ) : hasFriends === false ? (
          /* First-timer card */
          <div className="premium-card p-12 text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground mb-1">No connections yet</p>
            <p className="text-sm text-muted-foreground mb-4">Find and connect with people on T&S to start chatting</p>
            <Button onClick={() => setShowStartChatModal(true)}><Plus className="w-4 h-4 mr-2" /> Start Your First Chat</Button>
          </div>
        ) : (
          /* Loading state */
          <div className="premium-card p-12 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        )}
      </div>

      <StartCallDialog
        open={showVoiceChatModal}
        onOpenChange={setShowVoiceChatModal}
        onStartCall={handleStartCall}
        title="Coming Soon"
      />

      <StartCallDialog
        open={showStartChatModal}
        onOpenChange={setShowStartChatModal}
        onStartCall={handleStartCall}
        title="Start a Chat"
      />
    </div>
  );
}