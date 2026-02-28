import { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Users, Search, Phone, Video, Clock, UserPlus, UserCheck, UserX, Send, Flame, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { storage, type User, type FriendRequest, type CallStreak } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getStateName } from "@/lib/nigerianStates";
import api from "@/lib/api";

export default function ContactsPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { onlineUserIds } = useOutletContext<{ onlineUserIds: Set<number> }>();
  const [friends, setFriends] = useState<any[]>([]);
  const [discoverUsers, setDiscoverUsers] = useState<User[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);
  const [selectedStreak, setSelectedStreak] = useState<CallStreak | null>(null);
  const [isSearchingAPI, setIsSearchingAPI] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [apiResults, setApiResults] = useState<any[]>([]);

  const refreshData = async (silent = false) => {
    console.log(`ContactsPage: Refreshing data (silent: ${silent})...`);
    if (!silent) setIsRefreshing(true);

    try {
      const disc = storage.getDiscoverUsers();
      setDiscoverUsers(Array.isArray(disc) ? disc : []);

      const sent = storage.getSentRequests();
      setSentRequests(Array.isArray(sent) ? sent : []);

      // Add timeout to prevent stuck loading
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timed out")), 10000)
      );

      const [invitationsRes, friendsRes] = await Promise.race([
        Promise.all([
          api.get('/v1/chat/invitations'),
          api.get('/v1/chat/friends'),
        ]),
        timeoutPromise
      ]) as [any, any];

      setReceivedRequests(Array.isArray(invitationsRes.data) ? invitationsRes.data : []);
      setFriends(Array.isArray(friendsRes.data) ? friendsRes.data : []);
    } catch (error) {
      console.error("ContactsPage: Fatal refresh error:", error);
      if (!silent) {
        toast({
          title: "Connection issue",
          description: "Could not load contacts. Please check your connection.",
          variant: "destructive"
        });
      }
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    console.log("ContactsPage: Mounted");
    refreshData();

    // Auto-reload every 15 seconds
    const interval = setInterval(() => {
      refreshData(true);
    }, 15000);

    return () => {
      console.log("ContactsPage: Unmounted");
      clearInterval(interval);
    };
  }, []);

  const handleSendRequest = async (userId: string | number) => {
    try {
      await api.post('/v1/chat/invite', { user_id: userId });
      toast({ title: "Friend request sent!" });

      // Update local state to reflect invitation
      setApiResults(prev => prev.map(u =>
        u.id === userId ? { ...u, relationship_status: 'pending', is_sender: true } : u
      ));

      refreshData();
    } catch (error: any) {
      toast({
        title: "Failed to send request",
        description: error.response?.data?.message || "Already sent or connected",
        variant: "destructive"
      });
    }
  };

  const handleDiscoverSearch = async (query: string) => {
    if (!query || query.length < 2) {
      setApiResults([]);
      setHasSearched(false);
      return;
    }

    setIsSearchingAPI(true);
    setHasSearched(true);
    try {
      const response = await api.get(`/v1/chat/search?query=${encodeURIComponent(query)}`);
      setApiResults(response.data);
    } catch (error) {
      console.error("Search error:", error);
      toast({ title: "Search failed", variant: "destructive" });
    } finally {
      setIsSearchingAPI(false);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await api.post(`/v1/chat/requests/${requestId}/accept`);
      toast({ title: "Friend request accepted!" });
      refreshData();
    } catch (error: any) {
      toast({
        title: "Failed to accept request",
        description: error.response?.data?.message || "An error occurred",
        variant: "destructive"
      });
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await api.post(`/v1/chat/requests/${requestId}/reject`);
      toast({ title: "Friend request rejected" });
      refreshData();
    } catch (error: any) {
      toast({
        title: "Failed to reject request",
        description: error.response?.data?.message || "An error occurred",
        variant: "destructive"
      });
    }
  };

  const handleViewFriendDetails = (friend: User) => {
    const streak = storage.getCallStreak(friend.id);
    setSelectedFriend(friend);
    setSelectedStreak(streak);
  };

  const getStreak = (friendId: string | number) => {
    if (!friendId) return null;
    return storage.getCallStreak(String(friendId));
  };

  const getProfilePhoto = (userId: string | number): string | null => {
    if (!userId) return null;
    // Check if user has profile photo in settings
    const settings = storage.getUserSettings();
    // For friends, we'd need to store photos per user - for now use avatar
    return null;
  };

  const filteredFriends = (Array.isArray(friends) ? friends : []).filter(f =>
    f && (f.username || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isRefreshing && friends.length === 0 && receivedRequests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground animate-pulse">Loading contacts...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
        <p className="text-muted-foreground">Manage friends and discover users</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id="contacts-search"
          placeholder="Search friends or discover new users..."
          value={searchQuery}
          onChange={(e) => {
            const val = e.target.value;
            setSearchQuery(val);
            if (val.length >= 2) handleDiscoverSearch(val);
            else if (val.length === 0) setHasSearched(false);
          }}
          className="pl-10"
        />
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
              {(Array.isArray(filteredFriends) ? filteredFriends : []).filter(f => f && f.id).map((friend) => {
                const streak = getStreak(friend.id);
                const settings = storage.getUserSettings();

                return (
                  <div key={friend.id} className="flex items-center gap-4 p-4">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-medium text-foreground overflow-hidden">
                        {friend.avatar_url ? (
                          <img src={friend.avatar_url} alt={friend.username || "User"} className="w-full h-full object-cover" />
                        ) : (
                          (friend.username || 'U').charAt(0).toUpperCase()
                        )}
                      </div>
                      {onlineUserIds?.has(Number(friend.id)) && (
                        <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-card rounded-full animate-pulse shadow-sm" title="Online" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">@{friend.username || "anonymous"}</p>
                        {streak && streak.currentStreak >= 2 && (
                          <span className="flex items-center gap-1 text-xs text-orange-500 font-medium">
                            <Flame className="w-3 h-3" /> {streak.currentStreak}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{(friend.first_name || "") + " " + (friend.last_name || "")}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-primary"
                        onClick={() => navigate(`/chat?friend=${friend.id}`)}
                        title="Open Chat"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        title="Coming soon"
                        onClick={() =>
                          toast({
                            title: "Coming soon",
                            description: "Voice calls will be available soon.",
                          })
                        }
                      >
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        title="Coming soon"
                        onClick={() =>
                          toast({
                            title: "Coming soon",
                            description: "Video calls will be available soon.",
                          })
                        }
                      >
                        <Video className="w-4 h-4" />
                      </Button>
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
                {receivedRequests.filter(r => r && r.id).map((req) => (
                  <div key={req.id} className="flex items-center gap-4 p-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                      {(req.sender?.username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">@{req.sender?.username}</p>
                      <p className="text-xs text-muted-foreground">{req.sender?.first_name} {req.sender?.last_name}</p>
                    </div>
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
                {sentRequests.filter(r => r && r.id).map((req) => (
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
          {!hasSearched ? (
            <div className="premium-card p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Discover New Friends</h3>
              <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                Search for other users by their username or handle to start a conversation.
              </p>
              <Button
                size="lg"
                className="rounded-full px-8 shadow-lg shadow-primary/20"
                onClick={() => {
                  const input = document.getElementById('contacts-search') as HTMLInputElement;
                  if (input) {
                    input.focus();
                    if (searchQuery) handleDiscoverSearch(searchQuery);
                  }
                }}
              >
                <Search className="w-4 h-4 mr-2" /> Search for Friends
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">Search Results</h3>
                <Button variant="ghost" size="sm" onClick={() => setHasSearched(false)} className="text-xs">
                  Clear
                </Button>
              </div>

              {isSearchingAPI ? (
                <div className="flex flex-col items-center justify-center p-12">
                  <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-sm text-muted-foreground">Searching database...</p>
                </div>
              ) : apiResults.length > 0 ? (
                <div className="premium-card divide-y divide-border">
                  {apiResults.map((user) => (
                    <div key={user.id} className="flex items-center gap-4 p-4">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-medium overflow-hidden">
                        {(user.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground text-sm">@{user.username}</p>
                        <p className="text-xs text-muted-foreground">{user.first_name} {user.last_name}</p>
                      </div>

                      {user.relationship_status === 'accepted' ? (
                        <Button
                          size="sm" variant="ghost" className="text-xs h-8"
                          onClick={() => navigate(`/chat?friend=${user.id}`)}
                        >
                          <MessageSquare className="w-3 h-3 mr-1" /> Chat
                        </Button>
                      ) : user.relationship_status === 'pending' ? (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 opacity-60">
                          <Clock className="w-3 h-3" /> {user.is_sender ? 'Invited' : 'Pending'}
                        </span>
                      ) : (
                        <Button size="sm" onClick={() => handleSendRequest(user.id)} className="h-8 text-xs">
                          <UserPlus className="w-3 h-3 mr-1" /> Add
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="premium-card p-12 text-center">
                  <UserX className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No users found matching "{searchQuery}"</p>
                </div>
              )}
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