import { useState, useEffect, useCallback } from "react";
import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, Volume2, VolumeX, Wifi, WifiOff, Maximize2, Minimize2, Signal, X, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { storage } from "@/lib/storage";

interface ActiveCallUIProps {
  callType: "voice" | "video";
  contactName: string;
  contactId: string;
  contactAvatar?: string;
  currentStreak?: number;
  onEndCall: (duration: number, dataUsed: number) => void;
  onCancel: () => void;
}

type NetworkQuality = "excellent" | "good" | "fair" | "poor";

const qualityConfig: Record<NetworkQuality, { color: string; bars: number; label: string }> = {
  excellent: { color: "text-green-500", bars: 4, label: "Excellent" },
  good: { color: "text-emerald-500", bars: 3, label: "Good" },
  fair: { color: "text-amber-500", bars: 2, label: "Fair" },
  poor: { color: "text-red-500", bars: 1, label: "Poor" },
};

export default function ActiveCallUI({ 
  callType, 
  contactName,
  contactId,
  contactAvatar,
  currentStreak = 0,
  onEndCall,
  onCancel 
}: ActiveCallUIProps) {
  const [duration, setDuration] = useState(0);
  const [dataUsed, setDataUsed] = useState(0);
  const [networkQuality, setNetworkQuality] = useState<NetworkQuality>("excellent");
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isLowDataMode, setIsLowDataMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  // Load contact's profile photo
  useEffect(() => {
    const contact = storage.getUserById(contactId);
    if (contact?.avatarUrl) {
      setProfilePhoto(contact.avatarUrl);
    }
  }, [contactId]);

  // Simulate connection
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsConnecting(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Call timer
  useEffect(() => {
    if (isConnecting) return;
    
    const timer = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnecting]);

  // Simulate data usage
  useEffect(() => {
    if (isConnecting) return;

    const baseRate = callType === "video" ? (isLowDataMode ? 0.5 : 2.5) : (isLowDataMode ? 0.1 : 0.3);
    
    const timer = setInterval(() => {
      setDataUsed(prev => prev + baseRate);
    }, 1000);

    return () => clearInterval(timer);
  }, [callType, isLowDataMode, isConnecting]);

  // Simulate network quality changes
  useEffect(() => {
    if (isConnecting) return;

    const qualities: NetworkQuality[] = ["excellent", "good", "excellent", "fair", "good", "excellent"];
    let index = 0;

    const timer = setInterval(() => {
      index = (index + 1) % qualities.length;
      setNetworkQuality(qualities[index]);
    }, 5000);

    return () => clearInterval(timer);
  }, [isConnecting]);

  const formatTime = useCallback((seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  const formatDataUsage = useCallback((mb: number) => {
    if (mb < 1) return `${(mb * 1024).toFixed(0)} KB`;
    if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
    return `${mb.toFixed(1)} MB`;
  }, []);

  const handleEndCall = () => {
    onEndCall(duration, dataUsed);
  };

  const quality = qualityConfig[networkQuality];

  // Get the avatar to display
  const displayAvatar = contactAvatar || profilePhoto;

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col",
      callType === "video" 
        ? "bg-slate-900" 
        : "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
    )}>
      {/* Video Background (for video calls) */}
      {callType === "video" && !isVideoOff && (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900">
          {/* Simulated remote video - show profile image if available */}
          <div className="absolute inset-0 flex items-center justify-center">
            {displayAvatar ? (
              <img 
                src={displayAvatar} 
                alt={contactName} 
                className="w-48 h-48 rounded-full object-cover border-4 border-white/20 shadow-2xl"
              />
            ) : (
              <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border-4 border-white/20">
                <span className="text-6xl font-bold text-white/80">
                  {contactName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Self-view (for video calls) */}
      {callType === "video" && !isVideoOff && (
        <div className="absolute top-4 right-4 w-28 h-40 sm:w-36 sm:h-48 rounded-xl overflow-hidden bg-slate-700 shadow-2xl border border-white/10">
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-700">
            <span className="text-xl font-bold text-white/60">You</span>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="relative z-10 p-4 flex items-center justify-between">
        <button onClick={onCancel} className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <X className="w-5 h-5 text-white/70" />
        </button>

        {/* Network Quality Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-sm">
          <div className="flex items-end gap-0.5 h-4">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className={cn(
                  "w-1 rounded-full transition-all",
                  bar <= quality.bars ? quality.color.replace("text-", "bg-") : "bg-white/20",
                  bar === 1 && "h-1",
                  bar === 2 && "h-2",
                  bar === 3 && "h-3",
                  bar === 4 && "h-4"
                )}
              />
            ))}
          </div>
          <span className={cn("text-xs font-medium", quality.color)}>
            {quality.label}
          </span>
        </div>

        {callType === "video" && (
          <button 
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 text-white/70" />
            ) : (
              <Maximize2 className="w-5 h-5 text-white/70" />
            )}
          </button>
        )}
      </div>

      {/* Center content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-4">
        {/* Avatar (more prominent for voice calls) */}
        {(callType === "voice" || isVideoOff) && (
          <div className="relative mb-6">
            {/* Pulsing ring animation */}
            {!isConnecting && (
              <>
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" style={{ animationDuration: "2s" }} />
                <div className="absolute -inset-2 rounded-full bg-primary/10 animate-pulse" />
              </>
            )}
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-2xl overflow-hidden">
              {displayAvatar ? (
                <img src={displayAvatar} alt={contactName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-5xl sm:text-6xl font-bold text-white">
                  {contactName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Contact name and status */}
        <h2 className="text-xl sm:text-2xl font-semibold text-white mb-1">
          {contactName}
        </h2>

        {/* Current streak indicator */}
        {currentStreak > 0 && (
          <div className="flex items-center gap-1 mb-2 px-3 py-1 rounded-full bg-orange-500/20">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-medium text-orange-400">{currentStreak} day streak</span>
          </div>
        )}
        
        {isConnecting ? (
          <p className="text-white/60 animate-pulse">Connecting...</p>
        ) : (
          <div className="flex flex-col items-center gap-3">
            {/* Call Timer */}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-3xl sm:text-4xl font-mono font-bold text-white">
                {formatTime(duration)}
              </span>
            </div>

            {/* Data Usage Indicator */}
            <div className="flex items-center gap-4 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <Wifi className={cn("w-4 h-4", isLowDataMode ? "text-amber-400" : "text-white/70")} />
                <span className="text-sm text-white/80">{formatDataUsage(dataUsed)}</span>
              </div>
              <div className="w-px h-4 bg-white/20" />
              <div className="flex items-center gap-2">
                <Signal className={cn("w-4 h-4", quality.color)} />
                <span className="text-sm text-white/80">{networkQuality}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Low Data Mode Toggle */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
          <WifiOff className={cn("w-4 h-4", isLowDataMode ? "text-amber-400" : "text-white/50")} />
          <span className={cn("text-sm font-medium", isLowDataMode ? "text-amber-400" : "text-white/70")}>
            Low Data Mode
          </span>
          <Switch 
            checked={isLowDataMode} 
            onCheckedChange={setIsLowDataMode}
            className="data-[state=checked]:bg-amber-500"
          />
          {isLowDataMode && (
            <span className="text-xs text-amber-400/80 ml-1">Saving data</span>
          )}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="relative z-10 p-6 pb-safe">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          {/* Mute */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-all",
              isMuted 
                ? "bg-red-500/20 text-red-400" 
                : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Video toggle (only for video calls) */}
          {callType === "video" && (
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center transition-all",
                isVideoOff 
                  ? "bg-red-500/20 text-red-400" 
                  : "bg-white/10 text-white hover:bg-white/20"
              )}
            >
              {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </button>
          )}

          {/* End Call */}
          <button
            onClick={handleEndCall}
            className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-all shadow-lg shadow-red-500/30 active:scale-95"
          >
            <PhoneOff className="w-7 h-7 text-white" />
          </button>

          {/* Speaker */}
          <button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-all",
              !isSpeakerOn 
                ? "bg-red-500/20 text-red-400" 
                : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          {/* Voice call icon (for voice calls only) */}
          {callType === "voice" && (
            <button
              className="w-14 h-14 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-all"
            >
              <Phone className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}