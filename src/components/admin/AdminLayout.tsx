import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Wallet,
    Receipt,
    LogOut,
    Menu,
    X,
    ChevronDown,
    Shield,
    Database,
    DollarSign,
    Activity,
    BarChart3,
    UserCog,
    Settings,
    Wifi,
    UserCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";

const navigation = [
    {
        name: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Users",
        icon: Users,
        children: [
            { name: "All Users", href: "/admin/users" },
            { name: "User Wallets", href: "/admin/users/wallets" },
            { name: "User Transactions", href: "/admin/users/transactions" },
        ],
    },
    {
        name: "Data Services",
        icon: Database,
        children: [
            { name: "Networks", href: "/admin/data/networks" },
            { name: "Data Plans", href: "/admin/data/plans" },
            { name: "Pricing & Margins", href: "/admin/data/pricing" },
        ],
    },
    {
        name: "Transactions",
        icon: Receipt,
        children: [
            { name: "Transactions", href: "/admin/transactions" },
        ],
    },
    {
        name: "Wallet & Finance",
        icon: Wallet,
        children: [
            { name: "Wallet Overview", href: "/admin/wallets" },
            { name: "Funding History", href: "/admin/wallets/funding" },
            { name: "Payouts", href: "/admin/wallets/payouts" },
        ],
    },
    {
        name: "Providers",
        icon: Wifi,
        children: [
            { name: "Providers", href: "/admin/providers" },
        ],
    },
    {
        name: "Reports",
        icon: BarChart3,
        children: [
            { name: "Sales Report", href: "/admin/reports/sales" },
            { name: "Profit Report", href: "/admin/reports/profit" },
            { name: "User Growth", href: "/admin/reports/users" },
        ],
    },
    {
        name: "Administration",
        icon: UserCog,
        children: [
            { name: "Admins", href: "/admin/admins" },
            { name: "Roles & Permissions", href: "/admin/roles" },
            { name: "Activity Logs", href: "/admin/activity-logs" },
        ],
    },
    {
        name: "Settings",
        icon: Settings,
        children: [
            { name: "General Settings", href: "/admin/settings/general" },
            { name: "Payment Gateways", href: "/admin/settings/payments" },
            { name: "Broadcast", href: "/admin/settings/notifications" },
            { name: "Security", href: "/admin/settings/security" },
        ],
    },
];

export function AdminLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [adminName, setAdminName] = useState<string>("Admin");
    const [expandedItems, setExpandedItems] = useState<string[]>([
        "Users",
        "Data Services",
        "Transactions",
    ]);

    useEffect(() => {
        authService.getAdminProfile().then((data: any) => {
            if (data?.name) setAdminName(data.name);
        }).catch(() => { });
    }, []);

    const handleLogout = async () => {
        try {
            await authService.adminLogout();
        } catch (error) {
            console.error("Logout error:", error);
        }
        sessionStorage.removeItem("admin_token");
        navigate("/admin/login");
    };

    const toggleExpanded = (name: string) => {
        setExpandedItems((prev) =>
            prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
        );
    };

    const isActive = (href: string) => {
        // Handle query parameters for transaction status
        if (href.includes('?')) {
            return location.pathname + location.search === href;
        }
        return location.pathname === href || location.pathname.startsWith(href + "/");
    };

    const NavItem = ({ item, mobile = false }: { item: typeof navigation[0]; mobile?: boolean }) => {
        if (item.children) {
            const isExpanded = expandedItems.includes(item.name);
            const hasActiveChild = item.children.some((child) => isActive(child.href));

            return (
                <div>
                    <button
                        onClick={() => toggleExpanded(item.name)}
                        className={cn(
                            "flex items-center justify-between w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                            hasActiveChild
                                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                : "text-slate-300 hover:text-white hover:bg-slate-800"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5" />
                            {item.name}
                        </div>
                        <ChevronDown
                            className={cn(
                                "w-4 h-4 transition-transform",
                                isExpanded && "transform rotate-180"
                            )}
                        />
                    </button>
                    {isExpanded && (
                        <div className="ml-4 mt-1 space-y-1">
                            {item.children.map((child) => (
                                <Link
                                    key={child.href}
                                    to={child.href}
                                    onClick={() => mobile && setIsMobileMenuOpen(false)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                                        isActive(child.href)
                                            ? "bg-red-500 text-white"
                                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                                    )}
                                >
                                    {child.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <Link
                to={item.href!}
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive(item.href!)
                        ? "bg-red-500 text-white"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
            >
                <item.icon className="w-5 h-5" />
                {item.name}
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 border-r border-slate-800">
                {/* Logo */}
                <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-800">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                        <Shield className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <span className="font-semibold text-white">T&S Admin</span>
                        <p className="text-xs text-slate-400">Control Panel</p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {navigation.map((item) => (
                        <NavItem key={item.name} item={item} />
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 lg:pl-64">
                {/* Top bar */}
                <header className="sticky top-0 z-40 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8">
                    {/* Mobile menu button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="lg:hidden p-2 -ml-2 text-slate-900 dark:text-white"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    {/* Page title */}
                    <div className="flex items-center gap-2">
                        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Admin Dashboard
                        </h1>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" onClick={handleLogout} className="hidden lg:flex">
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                        {/* Profile Icon */}
                        <Link
                            to="/admin/profile"
                            title={adminName}
                            className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-red-700 text-white font-semibold text-sm hover:opacity-90 transition-opacity shrink-0"
                        >
                            {adminName.charAt(0).toUpperCase()}
                        </Link>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>

            {/* Mobile sidebar overlay */}
            {isMobileMenuOpen && (
                <div className="lg:hidden fixed inset-0 z-50">
                    <div
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                    <aside className="absolute left-0 top-0 bottom-0 w-72 bg-slate-900 animate-slide-down overflow-y-auto">
                        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                                    <Shield className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <span className="font-semibold text-white">T&S Admin</span>
                                    <p className="text-xs text-slate-400">Control Panel</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <nav className="p-4 space-y-1">
                            {navigation.map((item) => (
                                <NavItem key={item.name} item={item} mobile />
                            ))}
                        </nav>

                        <div className="p-4 border-t border-slate-800">
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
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

export default AdminLayout;
