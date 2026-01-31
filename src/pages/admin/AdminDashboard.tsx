import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  DollarSign,
  Database,
  Phone,
  LogOut,
  Shield,
  Gift,
  Calendar,
  UserCheck,
  UserX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminService, type AdminStats } from "@/services/admin.service";
import { authService, type User } from "@/services/auth.service";
import { type Transaction, type DataPurchase, type CallRecord } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [admin, setAdmin] = useState<User | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [purchases, setPurchases] = useState<DataPurchase[]>([]);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = async () => {
    setIsLoading(true);
    try {
      const [s, u, t, p, c, adminProfile] = await Promise.all([
        adminService.getStats(),
        adminService.getAllUsers(),
        adminService.getAllTransactions(),
        adminService.getDataPurchases(),
        adminService.getAllCalls(),
        authService.getAdminProfile(),
      ]);
      setStats(s);
      setUsers(u);
      setTransactions(t);
      setPurchases(p);
      setCalls(c);
      setAdmin(adminProfile);
    } catch (error) {
      console.error("Failed to refresh admin data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch dashboard data.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (!token) {
      navigate("/admin");
      return;
    }
    refreshData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authService.adminLogout();
    } catch (error) {
      console.error("Logout error:", error);
    }
    sessionStorage.removeItem('admin_token');
    navigate("/admin");
  };

  const handleToggleUserActive = async (userId: string | number, username: string) => {
    try {
      const result = await adminService.toggleUserActive(userId);
      refreshData();
      toast({
        title: result.isActive ? "User Activated" : "User Deactivated",
        description: `${username} has been ${result.isActive ? 'activated' : 'deactivated'}.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update user status.",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                {admin ? `Welcome, ${admin.username || admin.name}` : 'Admin Dashboard'}
              </h1>
              <p className="text-xs text-muted-foreground">T&S Data Control Panel</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="premium-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalUsers}</p>
                <p className="text-xs text-muted-foreground">Total Users ({stats.activeUsers} active)</p>
              </div>
            </div>
          </div>

          <div className="premium-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </div>

          <div className="premium-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Database className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalDataSold.toFixed(1)} GB</p>
                <p className="text-xs text-muted-foreground">Data Sold</p>
              </div>
            </div>
          </div>

          <div className="premium-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Phone className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalCalls}</p>
                <p className="text-xs text-muted-foreground">Total Calls</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        {isLoading && !stats ? (
          <div className="flex items-center justify-center p-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>

            {/* Tabs for detailed data */}
            <Tabs defaultValue="users" className="space-y-4">
              <TabsList className="grid grid-cols-4 w-full max-w-md">
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="purchases">Purchases</TabsTrigger>
                <TabsTrigger value="calls">Calls</TabsTrigger>
              </TabsList>

              <TabsContent value="users" className="space-y-4">
                <div className="premium-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Email</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Region</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground text-center">Role</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.length > 0 ? (
                          users.map((user) => (
                            <tr key={user.id} className="border-b border-border last:border-0">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white text-sm font-medium">
                                    {(user.username || user.email || "?").charAt(0).toUpperCase()}
                                  </div>
                                  <span className="font-medium text-foreground">{user.username || user.email || "Unknown User"}</span>
                                </div>
                              </td>
                              <td className="p-4 text-sm text-muted-foreground">{user.email}</td>
                              <td className="p-4 text-sm text-muted-foreground">{user.region}</td>
                              <td className="p-4 text-center">
                                <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 uppercase">
                                  {String(user.id).includes('admin') ? 'Admin' : 'User'}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium",
                                  user.isActive !== false
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                )}>
                                  {user.isActive !== false ? "Active" : "Deactivated"}
                                </span>
                              </td>
                              <td className="p-4">
                                <Button
                                  size="sm"
                                  variant={user.isActive !== false ? "destructive" : "default"}
                                  onClick={() => handleToggleUserActive(user.id, user.username)}
                                >
                                  {user.isActive !== false ? (
                                    <><UserX className="w-3 h-3 mr-1" /> Deactivate</>
                                  ) : (
                                    <><UserCheck className="w-3 h-3 mr-1" /> Activate</>
                                  )}
                                </Button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-muted-foreground">
                              No users registered yet
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="transactions" className="space-y-4">
                <div className="premium-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Type</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Amount</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.length > 0 ? (
                          transactions.map((txn) => (
                            <tr key={txn.id} className="border-b border-border last:border-0">
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium capitalize",
                                  txn.type === "data" && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                                  txn.type === "wallet" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                  txn.type === "gift" && "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
                                  txn.type === "call" && "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
                                )}>
                                  {txn.type}
                                </span>
                              </td>
                              <td className="p-4 text-sm text-foreground">{txn.description}</td>
                              <td className="p-4 text-sm font-medium text-foreground">{formatCurrency(txn.amount)}</td>
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium capitalize",
                                  txn.status === "completed" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                  txn.status === "pending" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                                  txn.status === "failed" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                                )}>
                                  {txn.status}
                                </span>
                              </td>
                              <td className="p-4 text-sm text-muted-foreground">{formatDate(txn.createdAt)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-muted-foreground">
                              No transactions yet
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="purchases" className="space-y-4">
                <div className="premium-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Bundle</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Size</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Network</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Type</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Price</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {purchases.length > 0 ? (
                          purchases.map((purchase) => (
                            <tr key={purchase.id} className="border-b border-border last:border-0">
                              <td className="p-4 text-sm font-medium text-foreground">{purchase.bundleName}</td>
                              <td className="p-4 text-sm text-foreground">{purchase.size} GB</td>
                              <td className="p-4">
                                <span className="px-2 py-1 rounded-full text-xs font-medium uppercase bg-muted text-foreground">
                                  {purchase.network}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-1">
                                  {purchase.isGift && (
                                    <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400">
                                      <Gift className="w-3 h-3" />
                                      Gift
                                    </span>
                                  )}
                                  {purchase.isScheduled && (
                                    <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                      <Calendar className="w-3 h-3" />
                                      Scheduled
                                    </span>
                                  )}
                                  {!purchase.isGift && !purchase.isScheduled && (
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                      Instant
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="p-4 text-sm font-medium text-foreground">{formatCurrency(purchase.price)}</td>
                              <td className="p-4 text-sm text-muted-foreground">{formatDate(purchase.createdAt)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-muted-foreground">
                              No purchases yet
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="calls" className="space-y-4">
                <div className="premium-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Contact</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Type</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Duration</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Data Used</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Quality</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calls.length > 0 ? (
                          calls.map((call) => (
                            <tr key={call.id} className="border-b border-border last:border-0">
                              <td className="p-4 text-sm font-medium text-foreground">{call.contactName}</td>
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium capitalize",
                                  call.type === "voice" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                  call.type === "video" && "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
                                )}>
                                  {call.type}
                                </span>
                              </td>
                              <td className="p-4 text-sm text-foreground">
                                {Math.floor(call.duration / 60)}:{(call.duration % 60).toString().padStart(2, "0")}
                              </td>
                              <td className="p-4 text-sm text-foreground">{call.dataUsed} MB</td>
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium capitalize",
                                  call.quality === "excellent" && "bg-green-100 text-green-700",
                                  call.quality === "good" && "bg-emerald-100 text-emerald-700",
                                  call.quality === "fair" && "bg-amber-100 text-amber-700",
                                  call.quality === "poor" && "bg-red-100 text-red-700",
                                )}>
                                  {call.quality}
                                </span>
                              </td>
                              <td className="p-4 text-sm text-muted-foreground">{formatDate(call.createdAt)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-muted-foreground">
                              No calls yet
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}