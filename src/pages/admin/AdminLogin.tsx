import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import { storage } from "@/lib/storage";
import { toast } from "sonner";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.adminLogin(formData);
      console.log('Admin login response:', response);

      // Hybrid Sync Strategy:
      // 1. Save Real Token
      if (response.access_token) {
        localStorage.setItem('admin_token', response.access_token);
      }

      // 2. Fetch User Profile if not in login response
      let user = response.user || response.admin;
      if (!user && response.access_token) {
        try {
          user = await authService.getAdminProfile();
        } catch (profileError) {
          console.error('Failed to fetch admin profile:', profileError);
        }
      }

      // 3. Mock Compatibility (Sync to storage.ts)
      if (user) {
        const mockAdmin = {
          id: String(user.id),
          username: user.username || user.name || user.email.split('@')[0],
          email: user.email,
          region: user.region || 'admin',
          tier: 'admin' as any,
          createdAt: new Date().toISOString(),
          isActive: true,
        };

        storage.setUser(mockAdmin as any);
        localStorage.setItem('ts_data_auth_token', `admin_token_${Date.now()}`);
      } else {
        console.warn('Could not determine admin user. Token stored, but profile sync skipped.');
        localStorage.setItem('ts_data_auth_token', `admin_token_${Date.now()}`);
      }

      storage.setAdminLoggedIn(true);
      toast.success("Welcome, Admin");
      navigate("/admin/dashboard");
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message || "Invalid admin credentials";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <div className="premium-card p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Admin Access</h1>
            <p className="text-muted-foreground mt-1">T&S Data Control Panel</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter admin email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? "Authenticating..." : "Access Dashboard"}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Admin access is read-only and for monitoring purposes only.
          </p>
        </div>
      </div>
    </div>
  );
}
