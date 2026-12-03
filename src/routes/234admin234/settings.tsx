import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { supabase } from "@/integrations/supabase/client";
import { 
  ShieldCheck, 
  Database, 
  Lock, 
  User, 
  Server, 
  CheckCircle, 
  Key, 
  Sparkles,
  Save,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/234admin234/settings")({
  head: () => ({
    meta: [{ title: "System & Security Settings — VAROTY Admin" }],
  }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    }
    load();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setUpdatingPassword(true);
    try {
      // Ensure active session is fresh before updating password in Supabase Auth DB
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        const { error: refreshErr } = await supabase.auth.refreshSession();
        if (refreshErr) {
          throw new Error("Session expired. Please sign in again before changing your password.");
        }
      }

      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      if (!data?.user) {
        throw new Error("Password update did not return an updated user record.");
      }

      // Refresh session so the updated credentials are immediately active at runtime
      const { data: refreshed } = await supabase.auth.refreshSession();
      setCurrentUser(refreshed?.user ?? data.user);

      toast.success("Admin password saved to database and active immediately");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Admin Settings & Security"
        subtitle="Security credentials, database connections, and operational configuration"
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8 max-w-5xl">
        {/* Administrator Profile */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">
                Administrator Identity
              </h3>
              <p className="text-xs text-white/40">Current active authenticated session</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] font-mono uppercase text-white/40 block">Email Account</span>
              <span className="text-sm font-medium text-white">{currentUser?.email || "admin@varoty.com"}</span>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] font-mono uppercase text-white/40 block">Assigned Role</span>
              <span className="text-sm font-mono text-[#D4AF37] font-semibold">Master Administrator (RBAC)</span>
            </div>
          </div>
        </div>

        {/* Change Admin Password */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">
                Update Admin Password
              </h3>
              <p className="text-xs text-white/40">Keep your master access credentials protected</p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">New Password</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">Confirm New Password</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#c49e2e] transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {updatingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save New Password</span>
            </button>
          </form>
        </div>

        {/* Database & Cloud Architecture Overview */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">
                Database Tables & Infrastructure
              </h3>
              <p className="text-xs text-white/40">Supabase Edge PostgreSQL sync status</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white">products</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-white/40">Catalog inventory & formulas</p>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white">coupons</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-white/40">Promotions & limits</p>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white">orders</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-white/40">Dispatches & payments</p>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white">profiles</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-white/40">RBAC role enforcement</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
