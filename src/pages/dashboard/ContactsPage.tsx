import { useState, useEffect } from "react";
import { Users, Search, Phone, Video, Clock, UserPlus, UserCheck, UserX, Send, Flame, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { storage, type User, type FriendRequest, type CallStreak } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getStateName } from "@/lib/nigerianStates";

export default function ContactsPage() {
  const { toast } = useToast();
  const [friends, setFriends] = useState<User[]>([]);
  const [discoverUsers, setDiscoverUsers] = useState<User[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);
  const [selectedStreak, setSelectedStreak] = useState<CallStreak | null>(null);

  const refreshData = () => {
    setFriends(storage.getFriends());
    setDiscoverUsers(storage.getDiscoverUsers());
    setSentRequests(storage.getSentRequests());
    setReceivedRequests(storage.getReceivedRequests());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSendRequest = (userId: string) => {
    const success = storage.sendFriendRequest(userId);
    if (success) {
      toast({ title: "Friend request sent!" });
      refreshData();
    }
  };

  const handleAcceptRequest = (requestId: string) => {
    storage.acceptFriendRequest(requestId);
    toast({ title: "Friend request accepted!" });
    refreshData();
  };

  const handleRejectRequest = (requestId: string) => {
    storage.rejectFriendRequest(requestId);
    toast({ title: "Friend request rejected" });
    refreshData();
  };

  const handleViewFriendDetails = (friend: User) => {
    const streak = storage.getCallStreak(friend.id);
    setSelectedFriend(friend);
    setSelectedStreak(streak);
  };

  const getStreak = (friendId: string) => {
    return storage.getCallStreak(friendId);
  };

  const getProfilePhoto = (userId: string): string | null => {
    // Check if user has profile photo in settings
    const settings = storage.getUserSettings();
    // For friends, we'd need to store photos per user - for now use avatar
    return null;
  };

  // Filter discover users - exclude those with pending requests or already friends
  const filteredDiscover = discoverUsers.filter(u => {
    const hasPendingRequest = [...sentRequests, ...receivedRequests].some(
      r => r.fromUserId === u.id || r.toUserId === u.id
    );
    const isFriend = friends.some(f => f.id === u.id);
    return !hasPendingRequest && !isFriend && u.username.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredFriends = friends.filter(f => f.username.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
        <p className="text-muted-foreground">Manage friends and discover users</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
      </div>

      <Tabs defaultValue="friends" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="friends">Friends ({friends.length})</TabsTrigger>
          <TabsTrigger value="requests">Requests ({receivedRequests.length})</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
        </TabsList>

        <TabsContent value="friends" className="mt-4">
          {filteredFriends.length > 0 ? (
            <div className="premium-card divide-y divide-border">
              {filteredFriends.map((friend) => {
                const streak = getStreak(friend.id);
                const settings = storage.getUserSettings();
                
                return (
                  <div key={friend.id} className="flex items-center gap-4 p-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-medium text-foreground overflow-hidden">
                      {friend.avatarUrl ? (
                        <img src={friend.avatarUrl} alt={friend.username} className="w-full h-full object-cover" />
                      ) : (
                        friend.username.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{friend.username}</p>
                        {streak && streak.currentStreak >= 2 && (
                          <span className="flex items-center gap-1 text-xs text-orange-500 font-medium">
                            <Flame className="w-3 h-3" /> {streak.currentStreak}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{getStateName(friend.region)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9"
                        onClick={() => handleViewFriendDetails(friend)}
                      >
                        <Info className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9"><Phone className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9"><Video className="w-4 h-4" /></Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="premium-card p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-foreground mb-1">No friends yet</p>
              <p className="text-sm text-muted-foreground">Discover users and send friend requests to start calling</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="mt-4 space-y-4">
          {receivedRequests.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Received</h3>
              <div className="premium-card divide-y divide-border">
                {receivedRequests.map((req) => (
                  <div key={req.id} className="flex items-center gap-4 p-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                      {req.fromUsername.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1"><p className="font-medium text-foreground">{req.fromUsername}</p></div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAcceptRequest(req.id)}><UserCheck className="w-4 h-4" /></Button>
                      <Button size="sm" variant="outline" onClick={() => handleRejectRequest(req.id)}><UserX className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {sentRequests.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Sent</h3>
              <div className="premium-card divide-y divide-border">
                {sentRequests.map((req) => (
                  <div key={req.id} className="flex items-center gap-4 p-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                      {req.toUsername.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1"><p className="font-medium text-foreground">{req.toUsername}</p></div>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {receivedRequests.length === 0 && sentRequests.length === 0 && (
            <div className="premium-card p-12 text-center">
              <Send className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No pending friend requests</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="discover" className="mt-4">
          {filteredDiscover.length > 0 ? (
            <div className="premium-card divide-y divide-border">
              {filteredDiscover.map((user) => (
                <div key={user.id} className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-medium overflow-hidden">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.username} className="w-full h-full object-cover" />
                    ) : (
                      user.username.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{user.username}</p>
                    <p className="text-xs text-muted-foreground">{getStateName(user.region)}</p>
                  </div>
                  <Button size="sm" onClick={() => handleSendRequest(user.id)}>
                    <UserPlus className="w-4 h-4" /> Add
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="premium-card p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No users to discover</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Friend Details Dialog */}
      <Dialog open={!!selectedFriend} onOpenChange={() => { setSelectedFriend(null); setSelectedStreak(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Friend Details</DialogTitle>
          </DialogHeader>
          {selectedFriend && (
            <div className="space-y-4 mt-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-medium overflow-hidden">
                  {selectedFriend.avatarUrl ? (
                    <img src={selectedFriend.avatarUrl} alt={selectedFriend.username} className="w-full h-full object-cover" />
                  ) : (
                    selectedFriend.username.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-lg font-semibold">{selectedFriend.username}</p>
                  <p className="text-sm text-muted-foreground">{getStateName(selectedFriend.region)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-secondary text-center">
                  <p className="text-2xl font-bold text-foreground">{selectedStreak?.totalCalls || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Calls</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <p className="text-2xl font-bold text-foreground">{selectedStreak?.currentStreak || 0}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Current Streak</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary text-center">
                  <p className="text-2xl font-bold text-foreground">{selectedStreak?.audioCalls || 0}</p>
                  <p className="text-xs text-muted-foreground">Audio Calls</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary text-center">
                  <p className="text-2xl font-bold text-foreground">{selectedStreak?.videoCalls || 0}</p>
                  <p className="text-xs text-muted-foreground">Video Calls</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                  <Flame className="w-5 h-5" />
                  <span className="font-medium">Longest Streak: {selectedStreak?.longestStreak || 0} days</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1"><Phone className="w-4 h-4" /> Voice Call</Button>
                <Button className="flex-1" variant="secondary"><Video className="w-4 h-4" /> Video Call</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}