import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { signInWithFrontendAdmin, verifyAdminStatus } from "@/lib/admin-auth";
import { ShieldCheck, Lock, Mail, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/234admin234/login")({
  head: () => ({
    meta: [
      { title: "Admin Portal Sign In — VAROTY" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialChecking, setInitialChecking] = useState(true);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutRemaining(0);
      return;
    }
    const tick = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutUntil(null);
        setLockoutRemaining(0);
        setFailedAttempts(0);
      } else {
        setLockoutRemaining(remaining);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  useEffect(() => {
    async function checkExisting() {
      if (!isSupabaseConfigured()) {
        const { isAdmin } = await verifyAdminStatus();
        if (isAdmin) {
          navigate({ to: "/234admin234" });
          return;
        }
        setInitialChecking(false);
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { isAdmin } = await verifyAdminStatus();
        if (isAdmin) {
          navigate({ to: "/234admin234" });
          return;
        }
      }
      setInitialChecking(false);
    }
    checkExisting();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutUntil && Date.now() < lockoutUntil) {
      toast.error(`Too many failed attempts. Please wait ${lockoutRemaining}s.`);
      return;
    }
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseConfigured()) {
        const ok = signInWithFrontendAdmin(email, password);
        if (!ok) {
          throw new Error("Invalid email or password");
        }
        setFailedAttempts(0);
        setLockoutUntil(null);
        toast.success("Welcome to VAROTY Admin Panel");
        navigate({ to: "/234admin234" });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        const status = await verifyAdminStatus();
        if (status.isAdmin) {
          setFailedAttempts(0);
          setLockoutUntil(null);
          toast.success("Welcome to VAROTY Admin Panel");
          navigate({ to: "/234admin234" });
        } else {
          await supabase.auth.signOut();
          toast.error("Access denied: You do not have administrator permissions");
        }
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        const until = Date.now() + 30_000;
        setLockoutUntil(until);
        toast.error("Too many failed attempts. Login temporarily locked for 30 seconds.");
      } else {
        toast.error(err.message || "Invalid email or password");
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialChecking) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center text-white">
        <Loader2 className="w-6 h-6 text-[#D4AF37] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-[#D4AF37]/30">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#D4AF37]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10 px-4">
        {/* Brand Monogram */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-b from-[#D4AF37]/20 to-[#926F34]/5 border border-[#D4AF37]/40 text-[#D4AF37] font-serif font-bold text-3xl shadow-[0_0_30px_rgba(212,175,55,0.15)] mb-6">
          V
        </div>
        <h2 className="text-3xl font-serif font-bold tracking-tight text-white">
          VAROTY
        </h2>
        <p className="mt-1 text-xs font-mono tracking-widest text-[#D4AF37] uppercase">
          Administrative Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 z-10">
        <div className="bg-[#131316] py-8 px-6 sm:px-10 border border-white/10 rounded-2xl shadow-2xl space-y-6">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-white/70 block">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="admin@varoty.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-white/70 block">
                Secret Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || lockoutRemaining > 0}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#C5A030] to-[#926F34] text-black font-semibold text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:opacity-95 transition-all disabled:opacity-50"
            >
                { lockoutRemaining > 0 ? (
                  <span>Locked ({lockoutRemaining}s)</span>
                ) : loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Enter Admin Dashboard</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
            </button>
          </form>

          <div className="pt-4 border-t border-white/5 text-center">
            <a
              href="/"
              className="text-xs text-white/40 hover:text-white transition-colors"
            >
              ← Back to VAROTY Storefront
            </a>
          </div>
        </div>

        {/* Note about credentials */}
        <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
          <p className="text-[11px] text-white/50">
            {isSupabaseConfigured()
              ? "Protected by Supabase Role-Based Access Control."
              : "Frontend Admin Portal Access."}
          </p>
          <p className="text-[10px] text-[#D4AF37]/70 font-mono">
            {isSupabaseConfigured()
              ? "Requires 'admin' status in profiles table."
              : "Authorized VAROTY administrator session."}
          </p>
        </div>
      </div>
    </div>
  );
}
