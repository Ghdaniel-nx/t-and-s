import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet, useSearchParams } from "react-router-dom";
import {
  Home,
  Wifi,
  MessageSquare,
  Users,
  Wallet,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  MessageCircle,
  Gift,
  ChevronDown,
  ChevronUp,
  Inbox,
  Book,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/components/user/TierBadge";
import { useAuth } from "@/hooks/useAuth";
import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { storage } from "@/lib/storage";
import { cn, formatUsername } from "@/lib/utils";
import { toast } from "sonner";
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from "@/services/notification.service";

const navigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Data", href: "/dashboard/data", icon: Wifi },
  { name: "Messaging", href: "/chat", icon: MessageSquare },
  { name: "Contacts", href: "/dashboard/contacts", icon: Users },
  { name: "Wallet", href: "/dashboard/wallet", icon: Wallet },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
  { name: "Docs", href: "/dashboard/docs", icon: Book },
];

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isLoading, isAuthenticated, refreshUser } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(new Set());
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/signin");
    }
  }, [isLoading, isAuthenticated, navigate]);

  // Load profile photo and notifications, and auto-refresh notifications
  useEffect(() => {
    if (!user) return;

    const settings = storage.getUserSettings();
    setProfilePhoto(settings.profilePhoto || user.avatarUrl || null);

    let isCancelled = false;

    const loadNotifications = () => {
      fetchNotifications()
        .then((items) => {
          if (isCancelled) return;
          setNotifications(items);
          setUnreadCount(items.filter((n) => !n.isRead).length);
        })
        .catch(() => {
          if (isCancelled) return;
          setUnreadCount(0);
          setNotifications([]);
        });
    };

    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 30000); // auto-reload every 30s

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, [user]);

  const handleMarkAllRead = () => {
    markAllNotificationsRead()
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
        toast.success("All notifications marked as read");
      })
      .catch(() => {
        toast.error("Could not mark notifications as read");
      });
  };

  const handleMarkRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    markNotificationRead(notifId).catch(() => {
      // best-effort; we won't roll back optimistic update here
    });
  };

  const toggleExpand = (id: string, isRead: boolean) => {
    if (!isRead) {
      handleMarkRead(id);
    }
    setExpandedId(expandedId === id ? null : id);
  };

  // Presence Management
  useEffect(() => {
    if (!user || !isAuthenticated) return;

    (window as any).Pusher = Pusher;
    const echo = new Echo({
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

    const channel = echo.join('online');

    channel
      .here((users: any[]) => {
        setOnlineUserIds(new Set(users.map(u => u.id)));
      })
      .joining((user: any) => {
        setOnlineUserIds(prev => new Set([...prev, user.id]));
      })
      .leaving((user: any) => {
        setOnlineUserIds(prev => {
          const next = new Set(prev);
          next.delete(user.id);
          return next;
        });
      });

    // Listen for incoming messages on private user channel for global notifications
    const userChannel = echo.private(`App.Models.User.${user.id}`);
    userChannel.listen('.message.sent', (data: any) => {
      console.log("Global message received:", data);

      // Don't show toast if we are already in that specific chat
      const isChatPage = location.pathname === '/chat';
      const activeFriendId = searchParams.get('friend');

      if (isChatPage && activeFriendId === String(data.sender_id)) {
        return;
      }

      console.log("Showing toast for message from:", data.sender_username);

      toast(`New message from @${data.sender_username}`, {
        description: data.body.length > 60 ? data.body.substring(0, 60) + "..." : data.body,
        icon: <MessageCircle className="w-5 h-5 text-primary" />,
        action: {
          label: "Reply",
          onClick: () => navigate(`/chat?friend=${data.sender_id}`)
        },
        duration: 8000,
      });
    });

    return () => {
      echo.leave('online');
      echo.leave(`App.Models.User.${user.id}`);
      echo.disconnect();
    };
  }, [user, isAuthenticated, location.pathname, searchParams, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const UserAvatar = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
    const sizeClasses = {
      sm: "w-8 h-8 text-sm",
      md: "w-10 h-10 text-base",
      lg: "w-12 h-12 text-lg"
    };

    if (profilePhoto) {
      return (
        <img
          src={profilePhoto}
          alt={user.username}
          className={cn("rounded-full object-cover", sizeClasses[size])}
        />
      );
    }
    return (
      <div className={cn(
        "rounded-full bg-sidebar-primary/20 flex items-center justify-center text-sidebar-foreground font-medium",
        sizeClasses[size]
      )}>
        {user.username.startsWith('ts.') ? user.username.charAt(3).toUpperCase() : user.username.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-sidebar border-r border-sidebar-border">
        {/* Logo */}
        <div className="h-16 flex items-center gap-2 px-6 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <Wifi className="w-4 h-4 text-sidebar-primary-foreground" />
          </div>
          <span className="font-semibold text-sidebar-foreground">T&S Data</span>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-sidebar-accent">
            <UserAvatar size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {formatUsername(user.username)}
              </p>
              <TierBadge tier={user.tier} size="sm" />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href !== "/dashboard" && location.pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-sidebar-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-40 h-16 bg-background/95 backdrop-blur-sm border-b border-border flex items-center justify-between px-4 lg:px-8">
          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-foreground"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Breadcrumb / Page title */}
          <div className="hidden lg:flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Dashboard</span>
            {location.pathname !== "/dashboard" && (
              <>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-foreground font-medium capitalize">
                  {location.pathname.split("/").pop()}
                </span>
              </>
            )}
          </div>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Wifi className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">T&S Data</span>
          </div>

          {/* Right side - Notifications & User */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <Dialog>
              <DialogTrigger asChild>
                <button className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-background">
                <DialogHeader className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <DialogTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-primary" />
                      Notifications
                    </DialogTitle>
                    {unreadCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="h-8 text-xs">
                        Mark all read
                      </Button>
                    )}
                  </div>
                </DialogHeader>
                <ScrollArea className="h-[400px]">
                  <div className="divide-y divide-border">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={cn(
                            "flex flex-col p-4 transition-colors",
                            !notif.isRead && "bg-primary/5"
                          )}
                        >
                          <div
                            className="flex items-start gap-3 cursor-pointer"
                            onClick={() => toggleExpand(notif.id, notif.isRead)}
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                              notif.type === 'gift_received' ? "bg-pink-100 dark:bg-pink-900/30 text-pink-600" : "bg-primary/10 text-primary"
                            )}>
                              {notif.type === 'gift_received' ? <Gift className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className={cn("text-sm font-medium leading-none", !notif.isRead && "text-foreground")}>
                                      {notif.title}
                                    </p>
                                    <span className={cn(
                                      "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border",
                                      notif.category === 'general'
                                        ? "bg-primary/5 text-primary border-primary/40"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-700"
                                    )}>
                                      {notif.category === 'general' ? 'General' : 'User'}
                                    </span>
                                  </div>
                                </div>
                                {expandedId === notif.id ? (
                                  <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                                )}
                              </div>
                              <p className={cn(
                                "text-xs text-muted-foreground transition-all duration-200",
                                expandedId === notif.id ? "" : "line-clamp-1"
                              )}>
                                {notif.message}
                              </p>
                              <p className="text-[10px] text-muted-foreground/70 mt-1">
                                {new Date(notif.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            {!notif.isRead && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-3">
                          <Inbox className="w-6 h-6 text-muted-foreground/50" />
                        </div>
                        <p className="text-sm font-medium text-foreground">All caught up!</p>
                        <p className="text-xs text-muted-foreground px-4 mt-1">
                          You don't have any new notifications at the moment.
                        </p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
            <TierBadge tier={user.tier} size="sm" className="hidden sm:flex" />
            <Link
              to="/dashboard/profile"
              title="My Profile"
              className="hover:opacity-80 transition-opacity"
            >
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={user.username}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-transparent hover:ring-primary/50 transition-all"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-foreground font-medium text-sm ring-2 ring-transparent hover:ring-primary/50 transition-all">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          <Outlet context={{ onlineUserIds }} />
        </main>

        {/* Mobile bottom navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border">
          <div className="flex items-center justify-around h-16">
            {navigation.slice(0, 5).map((item) => {
              const isActive = location.pathname === item.href ||
                (item.href !== "/dashboard" && location.pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 px-3 text-xs transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Mobile sidebar overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar animate-slide-down">
            <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                  <Wifi className="w-4 h-4 text-sidebar-primary-foreground" />
                </div>
                <span className="font-semibold text-sidebar-foreground">T&S Data</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-sidebar-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-sidebar-accent">
                <UserAvatar size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {formatUsername(user.username)}
                  </p>
                  <TierBadge tier={user.tier} size="sm" />
                </div>
              </div>
            </div>

            <nav className="p-4 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;