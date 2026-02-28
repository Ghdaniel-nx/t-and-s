import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminService, type AdminAccount } from "@/services/admin.service";
import { useToast } from "@/hooks/use-toast";

export default function Admins() {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"super_admin" | "staff">("staff");
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  const loadAdmins = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getAdmins();
      setAdmins(data);
    } catch (error: any) {
      console.error("Failed to load admins", error);
      toast({
        variant: "destructive",
        title: "Failed to load admins",
        description: error?.response?.data?.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleCreateAdmin = async () => {
    if (!name.trim() || !email.trim()) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Name and email are required.",
      });
      return;
    }

    try {
      const result = await adminService.createAdmin({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        role,
      });
      setTempPassword(result.temp_password);
      toast({ title: "Admin created successfully" });
      setIsDialogOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      setRole("staff");
      await loadAdmins();
    } catch (error: any) {
      console.error("Failed to create admin", error);
      toast({
        variant: "destructive",
        title: "Failed to create admin",
        description: error?.response?.data?.message || "Please check the details and try again.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Users</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage admin accounts and permissions
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setTempPassword(null); }}>
          <DialogTrigger asChild>
            <Button>Add Admin</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Admin</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="admin-name">Name</Label>
                <Input
                  id="admin-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Admin Name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-phone">Phone (optional)</Label>
                <Input
                  id="admin-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234..."
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={role} onValueChange={(val: "super_admin" | "staff") => setRole(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end pt-2 gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateAdmin}>
                  Create Admin
                </Button>
              </div>
              {tempPassword && (
                <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <p className="font-semibold mb-1">Temporary password</p>
                  <p className="font-mono break-all">{tempPassword}</p>
                  <p className="mt-1">
                    Share this password securely with the new admin. They can change it from their profile.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        {isLoading ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">Loading admins...</p>
        ) : admins.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No admins found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2 pr-4">Created</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((admin) => (
                  <tr key={admin.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2">
                        {admin.avatar_url && (
                          <img
                            src={admin.avatar_url}
                            alt={admin.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        <span className="font-medium text-slate-900 dark:text-white">{admin.name}</span>
                      </div>
                    </td>
                    <td className="py-2 pr-4 text-slate-700 dark:text-slate-300">{admin.email}</td>
                    <td className="py-2 pr-4 capitalize text-slate-700 dark:text-slate-300">{admin.role.replace("_", " ")}</td>
                    <td className="py-2 pr-4 text-slate-700 dark:text-slate-300">{admin.phone || "—"}</td>
                    <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">
                      {admin.created_at
                        ? new Date(admin.created_at).toLocaleDateString("en-NG", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
