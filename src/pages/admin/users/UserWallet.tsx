import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Wallet as WalletIcon, Plus, Minus, TrendingUp } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { User } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function UserWallet() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [wallet, setWallet] = useState<{ naira: number; data: number } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
    const [adjustmentType, setAdjustmentType] = useState<"credit" | "debit">("credit");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id]);

    const fetchData = async () => {
        try {
            const [userData, walletData] = await Promise.all([
                adminService.getUser(id!),
                adminService.getUserWallet(id!),
            ]);
            setUser(userData);
            setWallet(walletData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch wallet data",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdjustWallet = async () => {
        if (!amount || !description) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please fill in all fields",
            });
            return;
        }

        try {
            await adminService.adjustWallet({
                userId: id!,
                amount: parseFloat(amount),
                type: adjustmentType,
                description,
            });
            toast({
                title: "Wallet Adjusted",
                description: `Successfully ${adjustmentType}ed ₦${amount}`,
            });
            setIsAdjustDialogOpen(false);
            setAmount("");
            setDescription("");
            fetchData();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to adjust wallet",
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
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => navigate(`/admin/users/${id}`)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        {user?.username}'s Wallet
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Manage wallet balance and view transactions
                    </p>
                </div>
            </div>

            {/* Wallet Balance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <WalletIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Naira Balance</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(wallet?.naira ?? 0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Data Balance</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                                    {(wallet?.data ?? 0).toFixed(2)} GB
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
                <Button
                    onClick={() => {
                        setAdjustmentType("credit");
                        setIsAdjustDialogOpen(true);
                    }}
                    className="flex-1"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Credit Wallet
                </Button>
                <Button
                    variant="destructive"
                    onClick={() => {
                        setAdjustmentType("debit");
                        setIsAdjustDialogOpen(true);
                    }}
                    className="flex-1"
                >
                    <Minus className="w-4 h-4 mr-2" />
                    Debit Wallet
                </Button>
            </div>

            {/* Adjustment Dialog */}
            <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {adjustmentType === "credit" ? "Credit" : "Debit"} Wallet
                        </DialogTitle>
                        <DialogDescription>
                            {adjustmentType === "credit" ? "Add funds to" : "Deduct funds from"} user's wallet
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="amount">Amount (₦)</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Reason for adjustment"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAdjustWallet}>Confirm</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
