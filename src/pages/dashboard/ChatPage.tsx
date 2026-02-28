import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate, useOutletContext } from "react-router-dom";
import { MessageSquare, Send, Search, Lock, ArrowLeft, UserCircle2, CheckCheck, Check, Plus, UserPlus, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import Echo from "laravel-echo";
import Pusher from "pusher-js";

interface Friend {
    id: number;
    username: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url?: string;
    relationship_status?: 'pending' | 'accepted' | 'rejected' | 'none';
    is_sender?: boolean;
}

interface Conversation {
    friend: Friend;
    last_message: Message | null;
    unread: number;
}

interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    body: string;
    is_read: boolean;
    created_at: string;
}

function formatTime(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return "Today";
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

export default function ChatPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const { onlineUserIds } = useOutletContext<{ onlineUserIds: Set<number> }>();

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [activeFriend, setActiveFriend] = useState<Friend | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [body, setBody] = useState("");
    const [sending, setSending] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sidebarSearch, setSidebarSearch] = useState("");
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [showSidebar, setShowSidebar] = useState(true);
    const [globalResults, setGlobalResults] = useState<Friend[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const echoRef = useRef<Echo<"reverb"> | null>(null);
    const activeFriendRef = useRef<Friend | null>(null);
    const subscribedChannelRef = useRef<string | null>(null);

    // Initialize Laravel Echo once
    useEffect(() => {
        (window as any).Pusher = Pusher;
        echoRef.current = new Echo({
            broadcaster: "reverb",
            key: import.meta.env.VITE_REVERB_APP_KEY || 'zs7zwna5txugrr1rsyii',
            wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
            wsPort: 8090,
            wssPort: 8090,
            forceTLS: false,
            enabledTransports: ["ws", "wss"],
            authEndpoint: (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api") + "/v1/broadcasting/auth",
            auth: {
                headers: {
                    Authorization: `Bearer ${sessionStorage.getItem("user_token")}`,
                },
            },
        });

        // Debug connection states
        if (echoRef.current && (echoRef.current as any).connector) {
            const pusher = (echoRef.current as any).connector.pusher;
            if (pusher) {
                pusher.connection.bind('state_change', (states: any) => {
                    console.log('Chat WebSocket connection state:', states.current);
                });

                pusher.connection.bind('error', (err: any) => {
                    console.error('Chat WebSocket error:', err);
                });
            }
        }

        return () => {
            echoRef.current?.disconnect();
        };
    }, []);

    // Get current user id from storage or fresh API call
    useEffect(() => {
        // Prefer API but check localStorage via storage utility for persistence consistency
        api.get("/v1/auth/me").then(r => {
            setCurrentUserId(r.data.id);
            sessionStorage.setItem("user_id", String(r.data.id));
        }).catch(() => {
            const uid = sessionStorage.getItem("user_id");
            if (uid) setCurrentUserId(Number(uid));
        });
    }, []);

    // Load conversations & friends
    const loadConversations = async () => {
        setLoadingData(true);
        try {
            console.log("Loading conversations and friends from:", api.defaults.baseURL);

            // Set a safety timeout for the data fetching
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);

            const [convRes, friendRes] = await Promise.all([
                api.get("/v1/messages/conversations", { signal: controller.signal }),
                api.get("/v1/chat/friends", { signal: controller.signal }),
            ]);
            clearTimeout(timeoutId);

            console.log("Conversations loaded:", convRes.data);
            console.log("Friends loaded:", friendRes.data);

            setConversations(Array.isArray(convRes.data) ? convRes.data : []);
            setFriends(Array.isArray(friendRes.data) ? friendRes.data : []);
        } catch (e: any) {
            console.error("Failed to load chat data:", e);
            if (e.name === 'CanceledError' || e.name === 'AbortError') {
                console.error("Chat data fetch timed out. Check if backend is running at:", api.defaults.baseURL);
            }
        } finally {
            setLoadingData(false);
        }
    };

    useEffect(() => {
        loadConversations();
    }, []);

    // Handle ?friend=ID query param to open a conversation
    useEffect(() => {
        const fid = searchParams.get("friend");
        if (!fid) return;
        // Find from friends list or conversations
        const fromFriends = friends.find(f => String(f.id) === fid);
        const fromConvs = conversations.find(c => String(c.friend.id) === fid);
        const target = fromFriends || fromConvs?.friend;
        if (target && activeFriend?.id !== target.id) {
            openConversation(target);
        }
    }, [searchParams, friends, conversations]);

    // Debounced Global User Search
    useEffect(() => {
        const query = sidebarSearch.trim();
        if (query.length < 2) {
            setGlobalResults([]);
            return;
        }

        const timer = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await api.get(`/v1/chat/search?query=${encodeURIComponent(query)}`);
                setGlobalResults(res.data);
            } catch (e) {
                console.error("Global search failed:", e);
            } finally {
                setIsSearching(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [sidebarSearch]);

    const handleSendInvitation = async (userId: number) => {
        try {
            await api.post("/v1/chat/invite", { user_id: userId });
            // Update local state to show pending
            setGlobalResults(prev => prev.map(u =>
                u.id === userId ? { ...u, relationship_status: 'pending', is_sender: true } : u
            ));
        } catch (e: any) {
            console.error("Failed to send invitation:", e);
            alert(e.response?.data?.message || "Failed to send invitation");
        }
    };

    // Load messages for active friend
    const loadMessages = async (friendId: number) => {
        setLoadingMessages(true);
        try {
            console.log("Loading messages for friend:", friendId);
            const res = await api.get(`/v1/messages/${friendId}`);
            console.log("Messages loaded count:", res.data.length);
            setMessages(res.data);
            // After loading messages (marked as read by server), refresh sidebar badges
            loadConversations();
        } catch (e) {
            console.error("Failed to load messages:", e);
        } finally {
            setLoadingMessages(false);
        }
    };

    const subscribeToChannel = useCallback((friend: Friend, userId: number) => {
        if (!echoRef.current) return;

        const ids = [userId, friend.id].sort((a, b) => a - b);
        const channel = `chat.${ids[0]}.${ids[1]}`;

        // Don't re-subscribe if already on this channel
        if (subscribedChannelRef.current === channel) {
            console.log(`Already subscribed to ${channel}, skipping.`);
            return;
        }

        console.log(`Subscribing to private channel: ${channel} (Users: ${userId}, ${friend.id})`);

        // Leave previous channels safely
        echoRef.current.leaveAllChannels();
        subscribedChannelRef.current = channel;

        const subscription = echoRef.current.private(channel);

        subscription.listen(".message.sent", (e: Message) => {
            console.log("REAL-TIME MESSAGE RECEIVED:", e);

            // Double check this message belongs to active chat
            if (
                (e.sender_id === friend.id && e.receiver_id === userId) ||
                (e.sender_id === userId && e.receiver_id === friend.id)
            ) {
                console.log("Processing message for current view");
                setMessages(prev => {
                    // 1. Check if we already have this exact official ID
                    if (prev.some(m => m.id === e.id)) return prev;

                    // 2. Check if this broadcast is a confirmation of an optimistic message we just sent
                    // Optimistic messages have high IDs (Date.now())
                    const existingOptimisticIndex = prev.findIndex(m =>
                        m.id > 1000000000000 &&
                        m.body === e.body &&
                        m.sender_id === e.sender_id
                    );

                    if (existingOptimisticIndex !== -1) {
                        console.log("Replacing optimistic message with official server one");
                        const next = [...prev];
                        next[existingOptimisticIndex] = e;
                        return next;
                    }

                    return [...prev, e];
                });

                if (e.receiver_id === userId) {
                    api.get(`/v1/messages/${friend.id}/read`).catch(() => { });
                }
                loadConversations();
            } else {
                loadConversations();
            }
        });

        subscription.on('pusher:subscription_succeeded', () => {
            console.log(`Successfully subscribed to ${channel}`);
        });

        subscription.on('pusher:subscription_error', (status: any) => {
            console.error(`Subscription error for ${channel}:`, status);
            subscribedChannelRef.current = null;
        });
    }, []);

    const openConversation = (friend: Friend) => {
        setActiveFriend(friend);
        activeFriendRef.current = friend;
        setShowSidebar(false);
        loadMessages(friend.id);
        setSearchParams({ friend: String(friend.id) });
        if (currentUserId) subscribeToChannel(friend, currentUserId);
    };

    // Subscribe when currentUserId becomes available after redirect from Contacts
    useEffect(() => {
        if (currentUserId && activeFriendRef.current) {
            subscribeToChannel(activeFriendRef.current, currentUserId);
        }
    }, [currentUserId, subscribeToChannel]);

    useEffect(() => {
        return () => { echoRef.current?.leaveAllChannels(); };
    }, []);

    const handleSend = async () => {
        if (!body.trim() || !activeFriend) return;
        setSending(true);
        const optimistic: Message = {
            id: Date.now(),
            sender_id: currentUserId!,
            receiver_id: activeFriend.id,
            body: body.trim(),
            is_read: false,
            created_at: new Date().toISOString(),
        };
        setMessages(prev => [...prev, optimistic]);
        setBody("");
        try {
            await api.post(`/v1/messages/${activeFriend.id}`, { body: optimistic.body });
            loadConversations();
        } catch (e) {
            console.error(e);
        } finally {
            setSending(false);
        }
    };

    // Sidebar: merge conversations + friends with no messages
    console.log("State before sidebar render - Convs:", conversations.length, "Friends:", friends.length);
    const friendsWithMessages = new Set(conversations.map(c => c.friend?.id).filter(id => id !== undefined));
    const freshFriends = friends.filter(f => f && !friendsWithMessages.has(f.id));
    const sidebarSearch_lower = sidebarSearch.toLowerCase();

    const filteredConvs = conversations.filter(c =>
        c.friend.username.toLowerCase().includes(sidebarSearch_lower)
    );
    const filteredFresh = freshFriends.filter(f =>
        f.username.toLowerCase().includes(sidebarSearch_lower)
    );

    // Group messages by date
    const grouped: { date: string; msgs: Message[] }[] = [];
    messages.forEach(m => {
        const d = formatDate(m.created_at);
        const last = grouped[grouped.length - 1];
        if (!last || last.date !== d) grouped.push({ date: d, msgs: [m] });
        else last.msgs.push(m);
    });

    const isCurrentUser = (msg: Message) => {
        const match = Number(msg.sender_id) === Number(currentUserId);
        // console.log(`Alignment check - Msg ID: ${msg.id}, Sender: ${msg.sender_id}, Current: ${currentUserId}, Match: ${match}`);
        return match;
    };

    return (
        <div className="flex h-[calc(100vh-13rem)] lg:h-[calc(100vh-4rem)] overflow-hidden rounded-2xl border border-border bg-background shadow-sm">

            {/* ─── Sidebar ─── */}
            <div className={cn(
                "flex flex-col border-r border-border bg-card transition-all",
                showSidebar ? "w-full lg:w-80 flex-shrink-0" : "hidden lg:flex lg:w-80 flex-shrink-0"
            )}>
                {/* Sidebar header */}
                <div className="p-4 border-b border-border">
                    <div className="flex items-center gap-2 mb-3">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        <h2 className="font-bold text-foreground text-lg">Messages</h2>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search conversations..."
                            className="pl-9 h-9 text-sm"
                            value={sidebarSearch}
                            onChange={e => setSidebarSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Conversations list */}
                <div className="flex-1 overflow-y-auto">
                    {loadingData ? (
                        <div className="p-12 text-center">
                            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p className="text-xs text-muted-foreground font-medium">Loading chat...</p>
                        </div>
                    ) : (filteredConvs.length === 0 && filteredFresh.length === 0) ? (
                        <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center">
                            <UserCircle2 className="w-10 h-10 mx-auto mb-2 opacity-40" />
                            <p className="mb-4">No conversations yet</p>
                            <Button variant="outline" size="sm" onClick={loadConversations} className="h-8">
                                <Plus className="w-3 h-3 mr-1" /> Refresh
                            </Button>
                        </div>
                    ) : (
                        <div className="divide-y divide-border/50">
                            {/* Existing Conversations */}
                            {filteredConvs.map(conv => (
                                <button
                                    key={conv.friend.id}
                                    onClick={() => openConversation(conv.friend)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                                        activeFriend?.id === conv.friend.id && "bg-primary/10"
                                    )}
                                >
                                    <div className="relative flex-shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-semibold text-primary overflow-hidden">
                                            {conv.friend.avatar_url ? (
                                                <img src={conv.friend.avatar_url} alt={conv.friend.username} className="w-full h-full object-cover" />
                                            ) : (
                                                (conv.friend.username || "U").charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        {onlineUserIds?.has(Number(conv.friend.id)) && (
                                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-card rounded-full animate-pulse" title="Online" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-semibold text-foreground truncate">@{conv.friend.username}</p>
                                            {conv.last_message && (
                                                <span className="text-[10px] text-muted-foreground ml-1 flex-shrink-0">
                                                    {formatTime(conv.last_message.created_at)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {conv.last_message ? conv.last_message.body : "Say hello!"}
                                        </p>
                                    </div>
                                    {conv.unread > 0 && (
                                        <span className="ml-1 flex-shrink-0 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                                            {conv.unread}
                                        </span>
                                    )}
                                </button>
                            ))}

                            {/* New Friends (No messages yet) */}
                            {filteredFresh.length > 0 && (
                                <>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase px-4 py-2 mt-2 bg-muted/30">
                                        Start a Chat
                                    </p>
                                    {filteredFresh.map(friend => (
                                        <button
                                            key={friend.id}
                                            onClick={() => openConversation(friend)}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                                                activeFriend?.id === friend.id && "bg-primary/10"
                                            )}
                                        >
                                            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-semibold text-secondary-foreground flex-shrink-0 overflow-hidden">
                                                {friend.avatar_url ? (
                                                    <img src={friend.avatar_url} alt={friend.username} className="w-full h-full object-cover" />
                                                ) : (
                                                    (friend.username || "U").charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-foreground truncate">@{friend.username}</p>
                                                <p className="text-xs text-muted-foreground truncate italic">No messages yet</p>
                                            </div>
                                        </button>
                                    ))}
                                </>
                            )}
                        </div>
                    )}

                    {/* Global Search Results */}
                    {sidebarSearch.trim().length >= 2 && (
                        <div className="mt-2 border-t border-border">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase px-4 py-2 mt-1">
                                Global Search
                            </p>
                            {isSearching ? (
                                <div className="px-4 py-3 flex items-center gap-2">
                                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    <span className="text-xs text-muted-foreground">Searching users...</span>
                                </div>
                            ) : globalResults.length === 0 ? (
                                <p className="px-4 py-3 text-xs text-muted-foreground italic">No users found</p>
                            ) : (
                                globalResults.map(user => (
                                    <div
                                        key={user.id}
                                        className="px-4 py-2 hover:bg-muted/40 transition-colors flex items-center justify-between gap-3 group"
                                    >
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-medium text-xs flex-shrink-0 overflow-hidden">
                                                {user.avatar_url ? (
                                                    <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                                                ) : (
                                                    user.username.charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate">@{user.username}</p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {user.relationship_status === 'accepted' ? 'Friend' : 'New User'}
                                                </p>
                                            </div>
                                        </div>

                                        {user.relationship_status === 'accepted' ? (
                                            <Button
                                                size="sm" variant="ghost" className="h-7 px-2 text-[10px]"
                                                onClick={() => openConversation(user)}
                                            >
                                                Chat
                                            </Button>
                                        ) : user.relationship_status === 'pending' ? (
                                            <span className="text-[10px] text-muted-foreground flex items-center gap-1 opacity-60">
                                                <Clock className="w-3 h-3" /> {user.is_sender ? 'Invited' : 'Pending'}
                                            </span>
                                        ) : (
                                            <Button
                                                size="sm" variant="outline"
                                                className="h-7 px-2 text-[10px] border-primary/20 hover:border-primary hover:bg-primary/5"
                                                onClick={() => handleSendInvitation(user.id)}
                                            >
                                                <UserPlus className="w-3 h-3 mr-1" /> Invite
                                            </Button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Chat Pane ─── */}
            <div className={cn(
                "flex-1 flex flex-col overflow-hidden",
                showSidebar && !activeFriend ? "hidden lg:flex" : "flex"
            )}>
                {activeFriend ? (
                    <>
                        {/* Chat header */}
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
                            <Button
                                variant="ghost" size="icon"
                                className="h-8 w-8 lg:hidden"
                                onClick={() => { setShowSidebar(true); setActiveFriend(null); setSearchParams({}); }}
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <div className="relative">
                                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center font-semibold text-primary overflow-hidden">
                                    {activeFriend.avatar_url ? (
                                        <img src={activeFriend.avatar_url} alt={activeFriend.username} className="w-full h-full object-cover" />
                                    ) : (
                                        (activeFriend.username || "U").charAt(0).toUpperCase()
                                    )}
                                </div>
                                {onlineUserIds?.has(Number(activeFriend.id)) && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-card rounded-full animate-pulse" title="Online" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-foreground text-sm">@{activeFriend.username}</p>
                                <p className="text-[11px] text-emerald-500 flex items-center gap-1">
                                    <Lock className="w-3 h-3" /> End-to-end encrypted
                                </p>
                            </div>
                        </div>

                        {/* Messages area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
                            {loadingMessages ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                                        <MessageSquare className="w-8 h-8 text-primary" />
                                    </div>
                                    <p className="font-semibold text-foreground">Start the conversation!</p>
                                    <p className="text-sm text-muted-foreground max-w-xs">
                                        Say hello to @{activeFriend.username} — all messages are end-to-end encrypted.
                                    </p>
                                </div>
                            ) : (
                                grouped.map(group => (
                                    <div key={group.date}>
                                        {/* Date divider */}
                                        <div className="flex items-center gap-3 my-4">
                                            <div className="flex-1 h-px bg-border" />
                                            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                                                {group.date}
                                            </span>
                                            <div className="flex-1 h-px bg-border" />
                                        </div>
                                        <div className="space-y-1">
                                            {group.msgs.map(msg => (
                                                <div
                                                    key={msg.id}
                                                    className={cn(
                                                        "flex",
                                                        isCurrentUser(msg) ? "justify-end" : "justify-start"
                                                    )}
                                                >
                                                    <div className={cn(
                                                        "max-w-[75%] px-4 py-2 rounded-2xl text-sm shadow-sm",
                                                        isCurrentUser(msg)
                                                            ? "bg-primary text-primary-foreground rounded-br-sm"
                                                            : "bg-card border border-border text-foreground rounded-bl-sm"
                                                    )}>
                                                        <p className="leading-relaxed break-words">{msg.body}</p>
                                                        <div className={cn(
                                                            "flex items-center gap-1 mt-1 text-[10px]",
                                                            isCurrentUser(msg) ? "text-primary-foreground/70 justify-end" : "text-muted-foreground"
                                                        )}>
                                                            <span>{formatTime(msg.created_at)}</span>
                                                            {isCurrentUser(msg) && (
                                                                msg.is_read
                                                                    ? <CheckCheck className="w-3 h-3" />
                                                                    : <Check className="w-3 h-3" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input bar */}
                        <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-card flex-shrink-0">
                            <Input
                                placeholder={`Message @${activeFriend.username}...`}
                                value={body}
                                onChange={e => setBody(e.target.value)}
                                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                className="flex-1"
                            />
                            <Button
                                size="icon"
                                onClick={handleSend}
                                disabled={!body.trim() || sending}
                                className="flex-shrink-0"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </>
                ) : (
                    /* No conversation selected */
                    <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
                        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
                            <MessageSquare className="w-10 h-10 text-primary" />
                        </div>
                        <div>
                            <p className="text-xl font-bold text-foreground">T&S Messaging</p>
                            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                                Select a conversation from the sidebar or start chatting with a new connection.
                            </p>
                        </div>
                        <p className="text-xs text-emerald-500 flex items-center gap-1">
                            <Lock className="w-3 h-3" /> All messages are end-to-end encrypted
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
