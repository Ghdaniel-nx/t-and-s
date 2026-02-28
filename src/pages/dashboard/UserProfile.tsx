import { useState, useEffect } from "react";
import { User, Mail, Phone, Shield, CheckCircle, XCircle, Loader2, Camera, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TierBadge } from "@/components/user/TierBadge";
import { useAuth } from "@/hooks/useAuth";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { cn, formatUsername } from "@/lib/utils";
import api from "@/lib/api";

type SaveState = "idle" | "saving" | "success" | "error";
type BvnState = "idle" | "checking" | "verified" | "failed";

export default function UserProfile() {
    const { user, refreshUser } = useAuth();
    const { toast } = useToast();

    // Settings / photo
    const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

    // Profile form
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phone, setPhone] = useState("");
    const [profileSave, setProfileSave] = useState<SaveState>("idle");
    const [profileError, setProfileError] = useState("");

    // BVN form
    const [bvn, setBvn] = useState("");
    const [bvnState, setBvnState] = useState<BvnState>("idle");
    const [bvnMessage, setBvnMessage] = useState("");

    useEffect(() => {
        if (user) {
            const settings = storage.getUserSettings();
            setProfilePhoto(settings.profilePhoto || user.avatarUrl || null);
            const nameParts = user.username?.replace(/^ts\./, "").split(" ") ?? [];
            setFirstName(user.firstName ?? nameParts[0] ?? "");
            setLastName(user.lastName ?? nameParts[1] ?? "");
            setPhone(user.phone ?? "");
            if (user.bvn) setBvnState("verified");
        }
    }, [user]);

    if (!user) return null;

    const handleProfileSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setProfileSave("saving");
        setProfileError("");
        try {
            const response = await api.post("/v1/auth/update-profile", {
                first_name: firstName,
                last_name: lastName,
                phone,
            });
            if (response.data?.user) {
                storage.setUser({ ...user, ...response.data.user });
                refreshUser();
            }
            setProfileSave("success");
            toast({ title: "Profile updated successfully!" });
            setTimeout(() => setProfileSave("idle"), 3000);
        } catch (err: any) {
            const msg = err?.response?.data?.message || "Failed to save profile.";
            setProfileError(msg);
            setProfileSave("error");
            toast({ variant: "destructive", title: "Update failed", description: msg });
            setTimeout(() => setProfileSave("idle"), 3000);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("photo", file);
        try {
            const response = await api.post("/v1/auth/update-profile-photo", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (response.data.status === "success") {
                const photoUrl = response.data.avatar_url;
                storage.setUserSettings({ profilePhoto: photoUrl });
                const currentUser = storage.getUser();
                if (currentUser) storage.setUser({ ...currentUser, avatarUrl: photoUrl });
                setProfilePhoto(photoUrl);
                refreshUser();
                toast({ title: "Profile photo updated!" });
            }
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Upload failed",
                description: err?.response?.data?.message || "Could not upload photo",
            });
        }
    };

    const handleBvnUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (bvn.length !== 11 || !/^\d{11}$/.test(bvn)) {
            setBvnMessage("BVN must be exactly 11 digits.");
            setBvnState("failed");
            return;
        }
        setBvnState("checking");
        setBvnMessage("");
        try {
            await api.put("/v1/auth/update-bvn", { bvn });
            setBvnState("verified");
            setBvnMessage("BVN verified and saved successfully.");
            // update local storage
            const currentUser = storage.getUser();
            if (currentUser) storage.setUser({ ...currentUser, bvn });
            refreshUser();
            toast({ title: "BVN updated!" });
        } catch (err: any) {
            setBvnState("failed");
            const msg = err?.response?.data?.message || "BVN update failed. Please check and try again.";
            setBvnMessage(msg);
        }
    };

    const initials = user.username.startsWith("ts.")
        ? user.username.charAt(3).toUpperCase()
        : user.username.charAt(0).toUpperCase();

    return (
        <div className="space-y-8 max-w-2xl pb-20 lg:pb-0">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Manage your account information and identity verification.
                </p>
            </div>

            {/* Avatar + Summary */}
            <div className="premium-card p-6 flex items-center gap-5">
                <div className="relative shrink-0">
                    {profilePhoto ? (
                        <img
                            src={profilePhoto}
                            alt={user.username}
                            className="w-20 h-20 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary">
                            {initials}
                        </div>
                    )}
                    <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                        <Camera className="w-4 h-4 text-primary-foreground" />
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                </div>
                <div>
                    <p className="text-lg font-semibold text-foreground">{formatUsername(user.username)}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <TierBadge tier={user.tier} size="sm" />
                        {bvnState === "verified" || user.bvn ? (
                            <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium">
                                <CheckCircle className="w-3.5 h-3.5" /> BVN Verified
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                                <XCircle className="w-3.5 h-3.5" /> BVN Unverified
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Personal Information */}
            <div className="premium-card p-6">
                <h2 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    Personal Information
                </h2>
                <form onSubmit={handleProfileSave} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="firstName" className="text-sm text-muted-foreground">First Name</Label>
                            <Input
                                id="firstName"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="First name"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="lastName" className="text-sm text-muted-foreground">Last Name</Label>
                            <Input
                                id="lastName"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Last name"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-sm text-muted-foreground">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    id="email"
                                    value={user.email}
                                    disabled
                                    className="pl-9 bg-secondary/50 text-muted-foreground cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="phone" className="text-sm text-muted-foreground">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    id="phone"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="08012345678"
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </div>

                    {profileError && (
                        <p className="text-sm text-red-500">{profileError}</p>
                    )}

                    <div className="flex items-center gap-3 pt-2">
                        <Button
                            type="submit"
                            disabled={profileSave === "saving"}
                        >
                            {profileSave === "saving" ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                            ) : profileSave === "success" ? (
                                <><CheckCircle className="w-4 h-4 mr-2" /> Saved!</>
                            ) : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </div>

            {/* BVN Verification */}
            <div className="premium-card p-6">
                <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    BVN Verification
                </h2>
                <p className="text-sm text-muted-foreground mb-5">
                    Link your Bank Verification Number to confirm your identity and unlock full account features.
                </p>

                {bvnState === "verified" || user.bvn ? (
                    <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-green-800 dark:text-green-300">BVN Verified</p>
                            <p className="text-xs text-green-600 dark:text-green-400">
                                Your BVN has been confirmed on the system.
                                {user.bvn && (
                                    <span className="ml-1 font-mono">
                                        {user.bvn.slice(0, 3)}****{user.bvn.slice(-4)}
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleBvnUpdate} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="bvn" className="text-sm text-muted-foreground">Bank Verification Number (BVN)</Label>
                            <Input
                                id="bvn"
                                value={bvn}
                                onChange={(e) => setBvn(e.target.value.replace(/\D/g, "").slice(0, 11))}
                                placeholder="11-digit BVN"
                                maxLength={11}
                                className="font-mono tracking-wider"
                            />
                            <p className="text-xs text-muted-foreground">Enter your 11-digit BVN to verify your identity.</p>
                        </div>

                        {bvnMessage && (
                            <div className={cn(
                                "flex items-center gap-2 p-3 rounded-lg text-sm border",
                                bvnState === "failed"
                                    ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800"
                                    : "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                            )}>
                                {bvnState === "failed" ? <XCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
                                {bvnMessage}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={bvnState === "checking" || bvn.length !== 11}
                        >
                            {bvnState === "checking" ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...</>
                            ) : "Update BVN"}
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}
