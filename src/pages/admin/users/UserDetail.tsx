import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    ArrowLeft,
    User as UserIcon,
    Mail,
    MapPin,
    Calendar,
    Shield,
    UserCheck,
    UserX,
    Key,
    Wallet as WalletIcon,
    Receipt,
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import { User } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function UserDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchUser();
        }
    }, [id]);

    const fetchUser = async () => {
        try {
            const data = await adminService.getUser(id!);
            setUser(data);
        } catch (error) {
            console.error("Failed to fetch user:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch user details",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleActive = async () => {
        if (!user) return;
        try {
            const result = await adminService.toggleUserActive(user.id);
            setUser({ ...user, isActive: result.isActive });
            toast({
                title: result.isActive ? "User Activated" : "User Suspended",
                description: `${user.username} has been ${result.isActive ? "activated" : "suspended"}.`,
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update user status",
            });
        }
    };

    const handleResetPin = async () => {
        if (!user) return;
        try {
            const result = await adminService.resetUserPin(user.id);
            toast({
                title: "PIN Reset Successful",
                description: `New PIN: ${result.newPin}`,
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to reset PIN",
            });
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center p-20">
                <p className="text-slate-600 dark:text-slate-400">User not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => navigate("/admin/users")}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">User Details</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage user information and settings
                    </p>
                </div>
            </div>

            {/* User Info Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white text-2xl font-bold">
                            {(user.username || user.email || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                {user.username || "Unknown User"}
                            </h2>
                            <span
                                className={cn(
                                    "inline-block px-3 py-1 rounded-full text-xs font-medium mt-2",
                                    user.isActive !== false
                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                )}
                            >
                                {user.isActive !== false ? "Active" : "Suspended"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <Mail className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Email</p>
                            <p className="font-medium text-slate-900 dark:text-white">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <MapPin className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Region</p>
                            <p className="font-medium text-slate-900 dark:text-white">{user.region || "N/A"}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <Shield className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Tier</p>
                            <p className="font-medium text-slate-900 dark:text-white capitalize">
                                {user.tier || "Essential"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <Calendar className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Joined</p>
                            <p className="font-medium text-slate-900 dark:text-white">
                                {new Date(user.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button
                    variant={user.isActive !== false ? "destructive" : "default"}
                    onClick={handleToggleActive}
                    className="w-full"
                >
                    {user.isActive !== false ? (
                        <>
                            <UserX className="w-4 h-4 mr-2" />
                            Suspend User
                        </>
                    ) : (
                        <>
                            <UserCheck className="w-4 h-4 mr-2" />
                            Activate User
                        </>
                    )}
                </Button>

                <Button variant="outline" onClick={handleResetPin} className="w-full">
                    <Key className="w-4 h-4 mr-2" />
                    Reset PIN
                </Button>

                <Button
                    variant="outline"
                    onClick={() => navigate(`/admin/users/${user.id}/wallet`)}
                    className="w-full"
                >
                    <WalletIcon className="w-4 h-4 mr-2" />
                    View Wallet
                </Button>

                <Button
                    variant="outline"
                    onClick={() => navigate(`/admin/users/${user.id}/transactions`)}
                    className="w-full"
                >
                    <Receipt className="w-4 h-4 mr-2" />
                    View Transactions
                </Button>
            </div>
        </div>
    );
}
