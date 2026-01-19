import { useState, useEffect } from "react";
import { Phone, Video, Search, User, Flame } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { storage, type User as UserType } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface StartCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartCall: (contact: UserType, callType: "voice" | "video") => void;
}

export default function StartCallDialog({ open, onOpenChange, onStartCall }: StartCallDialogProps) {
  const [friends, setFriends] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContact, setSelectedContact] = useState<UserType | null>(null);

  useEffect(() => {
    if (open) {
      // Only friends can be called
      setFriends(storage.getFriends());
      setSearchQuery("");
      setSelectedContact(null);
    }
  }, [open]);

  const filteredFriends = friends.filter(friend =>
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartCall = (type: "voice" | "video") => {
    if (selectedContact) {
      onStartCall(selectedContact, type);
      onOpenChange(false);
    }
  };

  const getStreak = (friendId: string) => {
    const streak = storage.getCallStreak(friendId);
    return streak?.currentStreak || 0;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Start a Call</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search friends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Friends List */}
          <div className="max-h-64 overflow-y-auto space-y-1">
            {filteredFriends.length > 0 ? (
              filteredFriends.map((friend) => {
                const streak = getStreak(friend.id);
                return (
                  <button
                    key={friend.id}
                    onClick={() => setSelectedContact(friend)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
                      selectedContact?.id === friend.id
                        ? "bg-primary/10 border border-primary/30"
                        : "hover:bg-muted"
                    )}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white font-medium">
                      {friend.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground truncate">{friend.username}</p>
                        {streak >= 2 && (
                          <span className="flex items-center gap-0.5 text-xs text-orange-500">
                            <Flame className="w-3 h-3" />
                            {streak}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{friend.region}</p>
                    </div>
                  </button>
                );
              })
            ) : friends.length === 0 ? (
              <div className="text-center py-8">
                <User className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No friends yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Add friends from the Contacts page to start calling
                </p>
              </div>
            ) : (
              <div className="text-center py-8">
                <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No friends found</p>
              </div>
            )}
          </div>

          {/* Call buttons */}
          {selectedContact && (
            <div className="flex gap-3 pt-2 border-t">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleStartCall("voice")}
              >
                <Phone className="w-4 h-4 mr-2" />
                Voice Call
              </Button>
              <Button
                className="flex-1"
                onClick={() => handleStartCall("video")}
              >
                <Video className="w-4 h-4 mr-2" />
                Video Call
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
