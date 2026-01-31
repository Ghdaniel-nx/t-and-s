import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, UserCheck, UserX, Eye, Wallet as WalletIcon } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { User } from "@/services/auth.service";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AllUsers() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const filtered = users.filter(
                (user) =>
                    user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredUsers(filtered);
        } else {
            setFilteredUsers(users);
        }
    }, [searchQuery, users]);

    const fetchUsers = async () => {
        try {
            const data = await adminService.getAllUsers();
            setUsers(data);
            setFilteredUsers(data);
        } catch (error) {
            console.error("Failed to fetch users:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch users",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleActive = async (userId: string | number, username: string, isActive: boolean) => {
        try {
            const result = await adminService.toggleUserActive(userId);
            fetchUsers();
            toast({
                title: result.isActive ? "User Activated" : "User Suspended",
                description: `${username} has been ${result.isActive ? "activated" : "suspended"}.`,
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update user status",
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">All Users</h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage and monitor all registered users
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                    type="text"
                    placeholder="Search by username or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    User
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Email
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Region
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Status
                                </th>
                                <th className="text-left p-4 text-sm font-semibold text-slate-900 dark:text-white">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-b border-slate-200 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-medium">
                                                    {(user.username || user.email || "?").charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium text-slate-900 dark:text-white">
                                                    {user.username || user.email || "Unknown"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                            {user.email}
                                        </td>
                                        <td className="p-4 text-sm text-slate-600 dark:text-slate-400">
                                            {user.region || "N/A"}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={cn(
                                                    "px-3 py-1 rounded-full text-xs font-medium",
                                                    user.isActive !== false
                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                )}
                                            >
                                                {user.isActive !== false ? "Active" : "Suspended"}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => navigate(`/admin/users/${user.id}`)}
                                                >
                                                    <Eye className="w-4 h-4 mr-1" />
                                                    View
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => navigate(`/admin/users/${user.id}/wallet`)}
                                                >
                                                    <WalletIcon className="w-4 h-4 mr-1" />
                                                    Wallet
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant={user.isActive !== false ? "destructive" : "default"}
                                                    onClick={() =>
                                                        handleToggleActive(user.id, user.username, user.isActive !== false)
                                                    }
                                                >
                                                    {user.isActive !== false ? (
                                                        <>
                                                            <UserX className="w-4 h-4 mr-1" />
                                                            Suspend
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserCheck className="w-4 h-4 mr-1" />
                                                            Activate
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-600 dark:text-slate-400">
                                        {searchQuery ? "No users found matching your search" : "No users registered yet"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
