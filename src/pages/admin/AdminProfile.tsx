import { useState, useEffect, useRef } from "react";
import { User, Mail, Phone, Shield, CheckCircle, Loader2, Lock, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import adminApi from "@/lib/adminApi";

interface AdminProfileData {
    id: number;
    name: string;
    email: string;
    phone?: string;
    avatar_url?: string;
    role?: string;
    created_at: string;
}

type SaveState = "idle" | "saving" | "success" | "error";

export default function AdminProfile() {
    const [profile, setProfile] = useState<AdminProfileData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [photoUploading, setPhotoUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Profile form
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [profileSave, setProfileSave] = useState<SaveState>("idle");
    const [profileError, setProfileError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const data = await authService.getAdminProfile() as AdminProfileData;
                setProfile(data);
                setName(data.name || "");
                setPhone(data.phone || "");
                setAvatarUrl(data.avatar_url || null);
            } catch {
                /* swallow */
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, []);

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoUploading(true);
        const formData = new FormData();
        formData.append("photo", file);
        try {
            const response = await adminApi.post("/profile/photo", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            const url = response.data?.avatar_url;
            if (url) {
                setAvatarUrl(url);
                setProfile((prev) => prev ? { ...prev, avatar_url: url } : prev);
            }
        } catch {
            // silently fail — could add toast here
        } finally {
            setPhotoUploading(false);
            // Reset file input so the same file can be re-selected
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const handleProfileSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setProfileSave("saving");
        setProfileError("");
        try {
            const payload: Record<string, string> = { name, phone };
            if (currentPassword && newPassword) {
                payload.current_password = currentPassword;
                payload.password = newPassword;
                payload.password_confirmation = newPassword;
            }
            await adminApi.put("/profile", payload);
            setProfileSave("success");
            setCurrentPassword("");
            setNewPassword("");
            setTimeout(() => setProfileSave("idle"), 3000);
        } catch (err: any) {
            setProfileError(err?.response?.data?.message || "Failed to save profile.");
            setProfileSave("error");
            setTimeout(() => setProfileSave("idle"), 3000);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-red-500" />
            </div>
        );
    }

    const initials = profile?.name?.charAt(0)?.toUpperCase() ?? "A";

    return (
        <div className="space-y-8 max-w-2xl">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Manage your admin account information and profile picture.
                </p>
            </div>

            {/* Avatar + Info Summary */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex items-center gap-6">
                {/* Avatar with upload overlay */}
                <div className="relative shrink-0">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={profile?.name}
                            className="w-20 h-20 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                            <span className="text-3xl font-bold text-white">{initials}</span>
                        </div>
                    )}
                    {/* Camera overlay button */}
                    <label
                        className="absolute inset-0 rounded-full flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                        title="Upload photo"
                    >
                        {photoUploading ? (
                            <Loader2 className="w-6 h-6 text-white animate-spin" />
                        ) : (
                            <Camera className="w-6 h-6 text-white" />
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handlePhotoUpload}
                            disabled={photoUploading}
                        />
                    </label>
                </div>

                <div>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">{profile?.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{profile?.email}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                        <Shield className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">{profile?.role ?? "Admin"}</span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                        Hover over the photo to change it
                    </p>
                </div>
            </div>

            {/* Profile Update Form */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                    <User className="w-4 h-4 text-red-500" />
                    Personal Information
                </h2>
                <form onSubmit={handleProfileSave} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-sm text-slate-700 dark:text-slate-300">Full Name</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Admin Name"
                                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-sm text-slate-700 dark:text-slate-300">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    id="email"
                                    value={profile?.email ?? ""}
                                    disabled
                                    className="pl-9 bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 cursor-not-allowed border-slate-200 dark:border-slate-700"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="phone" className="text-sm text-slate-700 dark:text-slate-300">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    id="phone"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="08012345678"
                                    className="pl-9 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Change Password */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                            <Lock className="w-4 h-4 text-red-500" />
                            Change Password <span className="text-xs font-normal text-slate-400">(leave blank to keep current)</span>
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="currentPwd" className="text-sm text-slate-700 dark:text-slate-300">Current Password</Label>
                                <Input
                                    id="currentPwd"
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="newPwd" className="text-sm text-slate-700 dark:text-slate-300">New Password</Label>
                                <Input
                                    id="newPwd"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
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
                            className="bg-red-600 hover:bg-red-700 text-white"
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
        </div>
    );
}
