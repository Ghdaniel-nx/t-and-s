import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Index from "./pages/Index";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import { DashboardLayout } from "@/components/user/dashboard/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import DataPage from "./pages/dashboard/DataPage";
import WalletPage from "./pages/dashboard/WalletPage";
import CallsPage from "./pages/dashboard/CallsPage";
import ChatPage from "./pages/dashboard/ChatPage";
import ContactsPage from "./pages/dashboard/ContactsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import PoolsPage from "./pages/dashboard/PoolsPage";
import UserProfile from "./pages/dashboard/UserProfile";
import DocsPage from "./pages/dashboard/DocsPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AllUsers from "./pages/admin/users/AllUsers";
import UserDetail from "./pages/admin/users/UserDetail";
import UserWallet from "./pages/admin/users/UserWallet";
import UserTransactions from "./pages/admin/users/UserTransactions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import NotFound from "./pages/NotFound";

// Data Management
import Networks from "./pages/admin/data/Networks";
import DataPlans from "./pages/admin/data/DataPlans";
import Pricing from "./pages/admin/data/Pricing";

// Transactions
import AllTransactions from "./pages/admin/transactions/AllTransactions";

// Wallets
import WalletOverview from "./pages/admin/wallets/WalletOverview";
import FundingHistory from "./pages/admin/wallets/FundingHistory";
import Payouts from "./pages/admin/wallets/Payouts";

// Providers
import EpinsSettings from "./pages/admin/providers/EpinsSettings";
import APIStatus from "./pages/admin/providers/APIStatus";
import SyncLogs from "./pages/admin/providers/SyncLogs";
import Providers from "./pages/admin/providers/Providers";

// Reports
import SalesReport from "./pages/admin/reports/SalesReport";
import ProfitReport from "./pages/admin/reports/ProfitReport";
import UserGrowth from "./pages/admin/reports/UserGrowth";

// Administration
import Admins from "./pages/admin/administration/Admins";
import Roles from "./pages/admin/administration/Roles";
import ActivityLogs from "./pages/admin/administration/ActivityLogs";

// Settings
import GeneralSettings from "./pages/admin/settings/GeneralSettings";
import PaymentGateways from "./pages/admin/settings/PaymentGateways";
import Notifications from "./pages/admin/settings/Notifications";
import Security from "./pages/admin/settings/Security";
import AdminProfile from "./pages/admin/AdminProfile";

const AdminProtectedRoute = () => {
  const token = sessionStorage.getItem('admin_token');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />

          {/* Dashboard routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="data" element={<DataPage />} />
            <Route path="wallet" element={<WalletPage />} />
            <Route path="contacts" element={<ContactsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="pools" element={<PoolsPage />} />
            <Route path="docs" element={<DocsPage />} />
          </Route>

          {/* Messaging/Chat Route */}
          <Route element={<DashboardLayout />}>
            <Route path="/chat" element={<ChatPage />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              {/* Users */}
              <Route path="/admin/users" element={<AllUsers />} />
              <Route path="/admin/users/:id" element={<UserDetail />} />
              <Route path="/admin/users/:id/wallet" element={<UserWallet />} />
              <Route path="/admin/users/:id/transactions" element={<UserTransactions />} />

              {/* Data Services */}
              <Route path="/admin/data/networks" element={<Networks />} />
              <Route path="/admin/data/plans" element={<DataPlans />} />
              <Route path="/admin/data/pricing" element={<Pricing />} />

              {/* Transactions */}
              <Route path="/admin/transactions" element={<AllTransactions />} />

              {/* Wallets & Finance */}
              <Route path="/admin/wallets" element={<WalletOverview />} />
              <Route path="/admin/wallets/funding" element={<FundingHistory />} />
              <Route path="/admin/wallets/payouts" element={<Payouts />} />

              {/* Providers */}
              <Route path="/admin/providers" element={<Providers />} />
              <Route path="/admin/providers/epins" element={<EpinsSettings />} />
              <Route path="/admin/providers/status" element={<APIStatus />} />
              <Route path="/admin/providers/logs" element={<SyncLogs />} />

              {/* Reports */}
              <Route path="/admin/reports/sales" element={<SalesReport />} />
              <Route path="/admin/reports/profit" element={<ProfitReport />} />
              <Route path="/admin/reports/users" element={<UserGrowth />} />

              {/* Administration */}
              <Route path="/admin/admins" element={<Admins />} />
              <Route path="/admin/roles" element={<Roles />} />
              <Route path="/admin/activity-logs" element={<ActivityLogs />} />

              {/* Settings */}
              <Route path="/admin/settings/general" element={<GeneralSettings />} />
              <Route path="/admin/settings/payments" element={<PaymentGateways />} />
              <Route path="/admin/settings/notifications" element={<Notifications />} />
              <Route path="/admin/settings/security" element={<Security />} />
              {/* Admin Profile */}
              <Route path="/admin/profile" element={<AdminProfile />} />
            </Route>
          </Route>

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
