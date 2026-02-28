import { useState, useEffect } from "react";
import { Phone, Video, Search, User, Flame } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { storage, type User as UserType } from "@/lib/storage";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { toast } from "sonner";

interface StartCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartCall: (contact: UserType, callType: "voice" | "video") => void;
  title?: string;
}

export default function StartCallDialog({ open, onOpenChange, onStartCall, title = "Start a Call" }: StartCallDialogProps) {
  const [friends, setFriends] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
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

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.length >= 2 && title !== "Coming Soon") {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const response = await api.get(`/v1/chat/search?query=${searchQuery}`);
      // Filter out people who are already friends from search results
      const friendIds = friends.map(f => f.id);
      const filteredResults = response.data.filter((u: any) => !friendIds.includes(u.id));
      setSearchResults(filteredResults);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendInvitation = async (userId: string) => {
    try {
      await api.post('/v1/chat/invite', { user_id: userId });
      toast.success("Invitation sent!");
      // Update result status locally
      setSearchResults(prev => prev.map(u =>
        u.id === userId ? { ...u, relationship_status: 'pending', is_sender: true } : u
      ));
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to send invitation");
    }
  };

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
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          {title !== "Coming Soon" && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search friends..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          )}

          {title !== "Coming Soon" ? (
            <>
              {/* Friends & Search Results List */}
              <div className="max-h-64 overflow-y-auto space-y-1">
                {/* Regular Friends */}
                {filteredFriends.length > 0 && (
                  <>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase px-3 py-2">Friends</p>
                    {filteredFriends.map((friend) => {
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
                    })}
                  </>
                )}

                {/* Search Results (Other Users) */}
                {searchResults.length > 0 && (
                  <>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase px-3 py-2 border-t mt-2">Discover People</p>
                    {searchResults.map((user) => (
                      <div
                        key={user.id}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 group"
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-medium">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">@{user.username}</p>
                          <p className="text-xs text-muted-foreground">T&S Network</p>
                        </div>
                        {user.relationship_status === 'none' ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="rounded-full h-8"
                            onClick={() => handleSendInvitation(user.id)}
                          >
                            Invite
                          </Button>
                        ) : (
                          <span className="text-[10px] bg-muted px-2 py-1 rounded-full text-muted-foreground font-medium">
                            {user.relationship_status === 'pending' ? (user.is_sender ? 'Invited' : 'Pending') : 'Connected'}
                          </span>
                        )}
                      </div>
                    ))}
                  </>
                )}

                {filteredFriends.length === 0 && searchResults.length === 0 && !isSearching && (
                  <div className="text-center py-8">
                    {searchQuery ? (
                      <>
                        <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No users found</p>
                      </>
                    ) : (
                      <>
                        <User className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No friends yet</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Search for people using their handle to connect
                        </p>
                      </>
                    )}
                  </div>
                )}

                {isSearching && (
                  <div className="text-center py-8 animate-pulse">
                    <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Searching network...</p>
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
            </>
          ) : (
            <div className="py-12 text-center bg-muted/20 rounded-2xl border border-dashed">
              <Phone className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">This feature is in development.</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Stay tuned for high-quality voice calls!</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
