import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    Share2,
    TrendingUp,
    Shield,
    Clock,
    ChevronRight,
    Database,
    ArrowUpRight,
    UserPlus,
    Wifi,
    Gift,
    HelpCircle
} from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dataPoolService, type DataPool, type DataPoolMember } from "@/services/datapool.service";
import { userService } from "@/services/user.service";
import { toast } from "sonner";
import { cn, formatUsername } from "@/lib/utils";
import type { DataBundle } from "@/lib/storage";

const InfoTooltip = ({ content }: { content: string }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <HelpCircle className="w-3 h-3 text-muted-foreground/60 hover:text-foreground cursor-help transition-colors" />
        </TooltipTrigger>
        <TooltipContent className="max-w-[220px] text-[11px] leading-relaxed p-2 bg-slate-900 text-white border-slate-800">
            <p>{content}</p>
        </TooltipContent>
    </Tooltip>
);

export default function PoolsPage() {
    const [ownedPools, setOwnedPools] = useState<DataPool[]>([]);
    const [memberships, setMemberships] = useState<DataPoolMember[]>([]);
    const [bundles, setBundles] = useState<DataBundle[]>([]);
    const [loading, setLoading] = useState(true);
    const [newPoolName, setNewPoolName] = useState("");

    // Modal states
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showFundModal, setShowFundModal] = useState(false);
    const [showFetchModal, setShowFetchModal] = useState(false);
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [selectedPool, setSelectedPool] = useState<DataPool | null>(null);
    const [selectedMembership, setSelectedMembership] = useState<DataPoolMember | null>(null);

    // Form states
    const [inviteUser, setInviteUser] = useState("");
    const [inviteQuota, setInviteQuota] = useState("0");
    const [selectedPlanId, setSelectedPlanId] = useState("");
    const [fetchPhone, setFetchPhone] = useState("");
    const [selectedNetwork, setSelectedNetwork] = useState("mtn");

    const fetchPools = async () => {
        try {
            const data = await dataPoolService.getPools();
            setOwnedPools(data.owned_pools);
            setMemberships(data.memberships);
        } catch (error) {
            toast.error("Failed to load data pools");
        } finally {
            setLoading(false);
        }
    };

    const fetchPlans = async () => {
        try {
            const plans = await userService.getPlansByNetwork(selectedNetwork);
            setBundles(plans);
        } catch (error) {
            console.error("Failed to load plans", error);
        }
    };

    useEffect(() => {
        fetchPools();
        fetchPlans();
    }, [selectedNetwork]);

    const handleCreatePool = async () => {
        if (!newPoolName) return;
        try {
            await dataPoolService.createPool(newPoolName);
            toast.success("Pool created successfully");
            setNewPoolName("");
            fetchPools();
        } catch (error) {
            toast.error("Failed to create pool");
        }
    };

    const handleInvite = async () => {
        if (!selectedPool || !inviteUser) return;
        try {
            await dataPoolService.inviteMember(selectedPool.id, inviteUser, parseInt(inviteQuota));
            toast.success(`Invitation sent to ${inviteUser}`);
            setShowInviteModal(false);
            setInviteUser("");
            setInviteQuota("0");
            fetchPools();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to send invitation");
        }
    };

    const handleFund = async () => {
        if (!selectedPool || !selectedPlanId) return;
        try {
            await dataPoolService.fundPool(selectedPool.id, parseInt(selectedPlanId));
            toast.success("Pool funded successfully");
            setShowFundModal(false);
            setSelectedPlanId("");
            fetchPools();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to fund pool");
        }
    };

    const handleFetch = async () => {
        if (!selectedMembership || !selectedPlanId || !fetchPhone) return;
        try {
            await dataPoolService.fetchData(selectedMembership.pool_id, parseInt(selectedPlanId), fetchPhone);
            toast.success("Data fetch initiated");
            setShowFetchModal(false);
            setSelectedPlanId("");
            setFetchPhone("");
            fetchPools();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to fetch data");
        }
    };

    const handleAcceptInvite = async (membershipId: number) => {
        try {
            await dataPoolService.updateMembership(membershipId, 'accepted');
            toast.success("Pool invitation accepted");
            fetchPools();
        } catch (error) {
            toast.error("Failed to accept invitation");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20 lg:pb-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Data Pools</h1>
                    <p className="text-muted-foreground">Collaborative data sharing for your team or family</p>
                </div>
                <div className="flex gap-2">
                    <Input
                        placeholder="New Pool Name"
                        className="w-48 h-10 border-border"
                        value={newPoolName}
                        onChange={(e) => setNewPoolName(e.target.value)}
                    />
                    <Button onClick={handleCreatePool} className="bg-purple-600 hover:bg-purple-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Pool
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="owned" className="space-y-4">
                <TabsList className="bg-muted/50 p-1 rounded-lg">
                    <TabsTrigger value="owned" className="data-[state=active]:bg-background">My Pools</TabsTrigger>
                    <TabsTrigger value="memberships" className="data-[state=active]:bg-background">Memberships</TabsTrigger>
                </TabsList>

                <TabsContent value="owned" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {ownedPools.map((pool) => (
                            <Card key={pool.id} className="premium-card overflow-hidden">
                                <CardHeader className="bg-gradient-to-br from-purple-500/10 to-transparent">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="text-lg">{pool.name}</CardTitle>
                                            <CardDescription>Managed by you</CardDescription>
                                        </div>
                                        <button
                                            onClick={() => { setSelectedPool(pool); setShowMembersModal(true); }}
                                            className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 hover:bg-purple-200 transition-colors relative group"
                                            title="View Members"
                                        >
                                            <Users className="w-5 h-5" />
                                            {pool.members && pool.members.length > 0 && (
                                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                                                    {pool.members.length}
                                                </span>
                                            )}
                                            <div className="absolute top-full right-0 mt-2 hidden group-hover:block bg-slate-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap z-10">
                                                Click to view members
                                            </div>
                                        </button>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Remaining Volume</span>
                                            <span className="font-bold text-purple-600">{(pool.total_volume_mb / 1024).toFixed(1)} GB</span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-2">
                                            <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${Math.min(100, (pool.total_volume_mb / 10240) * 100)}%` }}></div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-purple-600 border-purple-200"
                                            onClick={() => { setSelectedPool(pool); setShowInviteModal(true); }}
                                        >
                                            <UserPlus className="w-3.5 h-3.5 mr-1" /> Invite
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="bg-purple-50 text-purple-600 border-purple-200"
                                            onClick={() => { setSelectedPool(pool); setShowFundModal(true); }}
                                        >
                                            <Wifi className="w-3.5 h-3.5 mr-1" /> Fund
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {ownedPools.length === 0 && (
                            <div className="col-span-full py-12 text-center premium-card">
                                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                    <Plus className="w-8 h-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium">No pools yet</h3>
                                <p className="text-muted-foreground max-w-xs mx-auto mb-6">Create a pool and invite members to start sharing data.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="memberships" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {memberships.map((membership) => (
                            <Card key={membership.id} className="premium-card">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="text-lg">{membership.pool?.name}</CardTitle>
                                            <CardDescription>Owner: {formatUsername(membership.pool?.owner?.username)}</CardDescription>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                            membership.status === 'accepted' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                        )}>
                                            {membership.status}
                                        </span>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground flex items-center gap-1.5">
                                            Monthly Quota
                                            <InfoTooltip content="The maximum amount of data this member can fetch from your pool each month." />
                                        </span>
                                        <span className="font-semibold">{membership.allotted_quota_mb === 0 ? 'Unlimited' : `${membership.allotted_quota_mb} MB`}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Used this month</span>
                                        <span className="font-semibold">{membership.used_quota_mb} MB</span>
                                    </div>

                                    {membership.status === 'pending' ? (
                                        <Button
                                            onClick={() => handleAcceptInvite(membership.id)}
                                            className="w-full bg-green-600 hover:bg-green-700"
                                        >
                                            Accept Invitation
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => { setSelectedMembership(membership); setShowFetchModal(true); }}
                                        >
                                            <span className="flex items-center gap-1.5">
                                                Fetch Data
                                                <InfoTooltip content="Instantly transfer data from this pool balance directly to your phone number." />
                                                <ArrowUpRight className="w-4 h-4" />
                                            </span>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))}

                        {memberships.length === 0 && (
                            <div className="col-span-full py-12 text-center premium-card">
                                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                    <Users className="w-8 h-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium">No active memberships</h3>
                                <p className="text-muted-foreground max-w-xs mx-auto">When someone invites you to a pool, it will appear here.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>

            {/* Invite Modal */}
            <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Invite Member</DialogTitle>
                        <DialogDescription>Add a member to "{selectedPool?.name}" by their username.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Username</label>
                            <div className="flex h-10 w-full overflow-hidden rounded-md border border-input ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                                <span className="flex items-center bg-muted px-3 text-sm font-bold text-muted-foreground border-r">
                                    @ts.
                                </span>
                                <input
                                    placeholder="username"
                                    value={inviteUser}
                                    onChange={(e) => setInviteUser(e.target.value.toLowerCase().replace(/\s/g, ''))}
                                    className="flex h-10 w-full bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-1.5">
                                Monthly Quota (MB, 0 for unlimited)
                                <InfoTooltip content="Set a spending limit for this member to protect your pool's data balance." />
                            </label>
                            <Input
                                type="number"
                                value={inviteQuota}
                                onChange={(e) => setInviteQuota(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleInvite} className="bg-purple-600">Send Invitation</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fund Modal */}
            <Dialog open={showFundModal} onOpenChange={setShowFundModal}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Fund Data Pool</DialogTitle>
                        <DialogDescription>Select a data plan to purchase into "{selectedPool?.name}".</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Network</label>
                            <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="mtn">MTN</SelectItem>
                                    <SelectItem value="airtel">Airtel</SelectItem>
                                    <SelectItem value="glo">Glo</SelectItem>
                                    <SelectItem value="9mobile">9Mobile</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Plan</label>
                            <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                                <SelectTrigger><SelectValue placeholder="Choose a plan" /></SelectTrigger>
                                <SelectContent>
                                    {bundles.map(b => (
                                        <SelectItem key={b.id} value={b.id.toString()}>
                                            {b.name} ({(b as any).volume || b.size}) - ₦{(b as any).selling_price || b.price}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleFund} className="bg-purple-600">Fund Pool</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fetch Modal */}
            <Dialog open={showFetchModal} onOpenChange={setShowFetchModal}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Fetch Data</DialogTitle>
                        <DialogDescription>Withdraw data from "{selectedMembership?.pool?.name}" to your phone.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Network</label>
                            <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="mtn">MTN</SelectItem>
                                    <SelectItem value="airtel">Airtel</SelectItem>
                                    <SelectItem value="glo">Glo</SelectItem>
                                    <SelectItem value="9mobile">9Mobile</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Amount</label>
                            <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                                <SelectTrigger><SelectValue placeholder="Choose amount" /></SelectTrigger>
                                <SelectContent>
                                    {bundles.map(b => (
                                        <SelectItem key={b.id} value={b.id.toString()}>
                                            {(b as any).volume || b.size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Phone Number</label>
                            <Input
                                placeholder="080..."
                                value={fetchPhone}
                                onChange={(e) => setFetchPhone(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleFetch} className="bg-purple-600">Withdraw Data</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Members Modal */}
            <Dialog open={showMembersModal} onOpenChange={setShowMembersModal}>
                <DialogContent className="sm:max-w-md rounded-2xl border-none shadow-2xl bg-background/95 backdrop-blur-xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold flex items-center gap-2">
                            <Users className="w-5 h-5 text-purple-500" />
                            Pool Members
                        </DialogTitle>
                        <DialogDescription>
                            Members of the <span className="font-bold text-foreground">"{selectedPool?.name}"</span> data pool.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {selectedPool?.members && selectedPool.members.length > 0 ? (
                            selectedPool.members.map((member) => (
                                <div key={member.id} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/50 hover:border-purple-500/30 transition-all group">
                                    <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-600 font-bold shrink-0 border border-purple-500/20 group-hover:scale-105 transition-transform">
                                        {member.user?.username.charAt(3).toUpperCase() || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-bold text-foreground truncate">
                                                {formatUsername(member.user?.username)}
                                            </p>
                                            <span className={cn(
                                                "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                                                member.status === 'accepted' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                            )}>
                                                {member.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-[10px] text-muted-foreground font-medium mt-1">
                                            <div className="flex items-center gap-1">
                                                <Database className="w-3 h-3" />
                                                <span>{member.used_quota_mb} MB used</span>
                                            </div>
                                            <span>{member.allotted_quota_mb === 0 ? 'Unlimited' : `${member.allotted_quota_mb}MB limit`}</span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-1 mt-2 overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-500",
                                                    (member.used_quota_mb / (member.allotted_quota_mb || 10000)) > 0.9 ? "bg-red-500" : "bg-purple-500"
                                                )}
                                                style={{ width: `${member.allotted_quota_mb === 0 ? Math.min(100, (member.used_quota_mb / 10240) * 100) : Math.min(100, (member.used_quota_mb / member.allotted_quota_mb) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-12 text-center bg-muted/20 rounded-3xl border-2 border-dashed border-border/50">
                                <UserPlus className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                                <p className="text-sm font-medium text-muted-foreground">No members invited yet.</p>
                                <Button
                                    variant="link"
                                    className="text-purple-600 text-xs mt-2"
                                    onClick={() => { setShowMembersModal(false); setShowInviteModal(true); }}
                                >
                                    Invite your first member
                                </Button>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button onClick={() => setShowMembersModal(false)} variant="secondary" className="w-full rounded-xl">Close View</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Info Card */}
            <Card className="bg-slate-900 text-white border-none shadow-premium overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                <CardHeader className="relative">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                            <Database className="w-5 h-5 text-purple-400" />
                        </div>
                        <CardTitle>How Data Pools Work</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="relative grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-xs">1</div>
                        <h4 className="font-semibold">Fund the Pool</h4>
                        <p className="text-sm text-slate-400">Owner adds data to the pool from their wallet. One purchase, many beneficiaries.</p>
                    </div>
                    <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-xs">2</div>
                        <h4 className="font-semibold">Invite & Set Quotas</h4>
                        <p className="text-sm text-slate-400">Add up to 5 members and set monthly limits to ensure fair usage across the group.</p>
                    </div>
                    <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-xs">3</div>
                        <h4 className="font-semibold">Direct Fetch</h4>
                        <p className="text-sm text-slate-400">Members can fetch data directly to their phone whenever they need it, instantly.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
