import { createFileRoute, Outlet, useLocation, useNavigate, Link, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { signOutFrontendAdmin, verifyAdminStatus } from "@/lib/admin-auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useAdminMobileMenu } from "@/lib/admin-mobile-menu";
import { useAdminSidebar } from "@/lib/admin-sidebar";
import { 
  ShieldAlert, 
  Loader2, 
  ArrowRight,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  BarChart3,
  TrendingUp,
  Tag,
  Users,
  Settings,
  Sparkles,
  LogOut,
  X,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  MoreHorizontal,
  Receipt
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/234admin234")({
  head: () => ({
    meta: [
      { title: "VAROTY — Staff Portal & Control Console" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", to: "/234admin234", icon: LayoutDashboard },
  { label: "Orders", to: "/234admin234/orders", icon: ShoppingBag },
  { label: "Catalogue", to: "/234admin234/products", icon: Package },
  { label: "Inventory", to: "/234admin234/inventory", icon: Boxes },
  { label: "Financials", to: "/234admin234/financials", icon: BarChart3 },
  { label: "Forecasting", to: "/234admin234/forecasting", icon: TrendingUp },
  { label: "Coupons", to: "/234admin234/coupons", icon: Tag },
  { label: "Customers", to: "/234admin234/customers", icon: Users },
  { label: "Settings", to: "/234admin234/settings", icon: Settings },
];

const FINANCIAL_SUB_ITEMS = [
  { label: "Financial Overview", to: "/234admin234/financials", tab: "dashboard", icon: BarChart3 },
  { label: "Product Profitability", to: "/234admin234/financials", tab: "products", icon: Package },
  { label: "AI Assistant", to: "/234admin234/financials", tab: "assistant", icon: Sparkles },
  { label: "Ledger", to: "/234admin234/financials", tab: "transactions", icon: Receipt },
];

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen: mobileMenuOpen, close: closeMobileMenu } = useAdminMobileMenu();
  const { isHidden: isSidebarHidden, show: showSidebar, hide: hideSidebar } = useAdminSidebar();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [showMoreNav, setShowMoreNav] = useState(false);

  const isLoginPage = location.pathname === "/234admin234/login" || location.pathname === "/234admin234/login/";

  // Primary top 5 pages and secondary remaining pages
  const primaryNavItems = ADMIN_NAV_ITEMS.slice(0, 5);
  const secondaryNavItems = ADMIN_NAV_ITEMS.slice(5);

  const isSecondaryActive = secondaryNavItems.some((item) =>
    location.pathname.startsWith(item.to)
  );

  const isNavExpanded = showMoreNav || isSecondaryActive;

  const isFinancialsActive = location.pathname.startsWith("/234admin234/financials");

  // Reactively derive current tab from TanStack Router state so the
  // sub-sidebar highlight updates immediately on every navigation.
  const routerState = useRouterState();
  const currentTab = (() => {
    const searchStr = routerState.location.searchStr ?? "";
    const params = new URLSearchParams(searchStr);
    return params.get("tab") || "dashboard";
  })();

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);

  // Hide sidebar on scroll (any direction), restore via eye button
  useEffect(() => {
    if (isLoginPage) return;
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) > 30) {
        hideSidebar();
        lastScrollY = currentScrollY;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLoginPage, hideSidebar]);

  useEffect(() => {
    let mounted = true;
    if (isLoginPage) {
      setCheckingAuth(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      verifyAdminStatus().then((status) => {
        if (!mounted) return;
        setIsAdmin(status.isAdmin);
        setUserEmail(status.email || null);
        setCheckingAuth(false);
        if (!status.isAdmin) {
          navigate({ to: "/234admin234/login" });
        }
      });
      return () => {
        mounted = false;
      };
    }

    async function checkAuth() {
      let { data: { session } } = await supabase.auth.getSession();

      if (session) {
        const isExpiring = session.expires_at ? (session.expires_at * 1000 <= Date.now() + 60000) : false;
        if (isExpiring) {
          try {
            const { data: ref } = await supabase.auth.refreshSession();
            if (ref?.session) {
              session = ref.session;
            }
          } catch (e) {
            console.warn("Session refresh in AdminLayout notice:", e);
          }
        }
      }

      if (!session) {
        if (mounted) {
          setIsAdmin(false);
          setCheckingAuth(false);
          navigate({ to: "/234admin234/login" });
        }
        return;
      }

      const status = await verifyAdminStatus();
      if (mounted) {
        setIsAdmin(status.isAdmin);
        setUserEmail(status.email || session.user.email || null);
        setCheckingAuth(false);
      }
    }

    void checkAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        setIsAdmin(false);
        navigate({ to: "/234admin234/login" });
      } else if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "TOKEN_REFRESHED") {
        void checkAuth();
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [isLoginPage, navigate]);

  const handleSignOut = async () => {
    try {
      closeMobileMenu();
      signOutFrontendAdmin();
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
      toast.success("Signed out of staff portal");
      navigate({ to: "/234admin234/login" });
    } catch (e: any) {
      toast.error(e?.message || "Failed to sign out");
    }
  };

  // If on login page, render clean outlet without admin wrapper
  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-[#070709] text-white selection:bg-[#D4AF37]/30">
        <Outlet />
      </div>
    );
  }

  // Loading spinner while checking credentials
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] animate-pulse">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-xs font-mono tracking-widest uppercase text-white/50">
          Verifying Administrator Privileges...
        </p>
      </div>
    );
  }

  // Unauthorized screen for non-admin logged-in users
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center p-6 text-white">
        <div className="max-w-md w-full bg-[#131316] border border-white/10 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-white tracking-tight">
              Access Restricted
            </h2>
            <p className="text-xs text-white/60 leading-relaxed">
              Your account ({userEmail || "current session"}) does not possess verified administrator privileges to access the VAROTY Console.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={() => navigate({ to: "/234admin234/login" })}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>Switch Admin Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="/"
              className="w-full py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-xs font-medium transition-colors"
            >
              Return to Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  const leftPad = !isSidebarHidden
    ? (isFinancialsActive ? "md:pl-26 lg:pl-28" : "md:pl-16 lg:pl-20")
    : "md:pl-0";

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-row min-w-0 selection:bg-[#D4AF37]/30 relative">
      {/* Reopen / Unhide Floating Tab when Desktop Sidebar is Hidden */}
      <AnimatePresence>
        {isSidebarHidden && (
          <motion.button
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={showSidebar}
            aria-label="Show Admin Navigation"
            className="group fixed left-0 top-1/2 -translate-y-1/2 z-50 select-none hidden md:flex items-center justify-center py-2.5 px-2 rounded-r-2xl bg-black/90 backdrop-blur-xl border border-l-0 border-[#C19552]/40 text-[#C19552] hover:text-white hover:bg-black shadow-[0_6px_20px_rgba(0,0,0,0.8),0_0_12px_rgba(193,149,82,0.25)] transition-all duration-200 hover:pr-3 cursor-pointer"
          >
            <Eye className="w-4 h-4 stroke-[1.75]" />
            <div className="absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-black/95 text-white text-xs font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 backdrop-blur-md">
              Show Admin Navigation
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Capsule Desktop Staff Sidebar */}
      <AnimatePresence>
        {!isSidebarHidden && (
          <motion.aside
            aria-label="Admin quick navigation"
            initial={{ x: -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed left-2.5 md:left-4 top-1/2 -translate-y-1/2 z-50 select-none hidden md:block"
          >
            {/* Ultra-Compact Luxury Obsidian & Champagne Gold Capsule Bar */}
            <div className="rounded-full bg-[#141416]/95 backdrop-blur-2xl p-1 md:p-1.5 flex flex-col items-center gap-1.5 shadow-[0_10px_35px_rgba(0,0,0,0.9),0_0_18px_rgba(193,149,82,0.18)] border border-[#C19552]/40">
              
              {/* Primary 5 Pages */}
              {primaryNavItems.map((item) => {
                const isActive =
                  item.to === "/234admin234"
                    ? location.pathname === "/234admin234" || location.pathname === "/234admin234/"
                    : location.pathname.startsWith(item.to);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`group relative flex items-center justify-center w-7.5 h-7.5 md:w-8 md:h-8 rounded-full transition-all duration-200 ${
                      isActive
                        ? "bg-[#C19552] text-black shadow-[0_0_12px_rgba(193,149,82,0.6)] scale-105 font-bold"
                        : "text-[#C19552]/80 hover:text-white hover:bg-[#C19552]/20 hover:scale-110 active:scale-95"
                    }`}
                    aria-label={item.label}
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[1.75]" />

                    {/* Floating Luxury Tooltip */}
                    <div className="absolute left-full ml-2.5 px-2.5 py-1 rounded-lg bg-black/95 text-white text-[11px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 flex items-center gap-1.5 backdrop-blur-md">
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="w-1 h-1 rounded-full bg-[#C19552] shadow-[0_0_6px_rgba(193,149,82,0.9)]" />
                      )}
                    </div>
                  </Link>
                );
              })}

              {/* 3 Dots Toggle Button for Remaining Pages */}
              <button
                onClick={() => setShowMoreNav((prev) => !prev)}
                className={`group relative flex items-center justify-center w-7.5 h-7.5 md:w-8 md:h-8 rounded-full transition-all duration-200 cursor-pointer ${
                  isNavExpanded
                    ? "bg-[#C19552]/20 text-[#C19552] border border-[#C19552]/40"
                    : "text-[#C19552]/80 hover:text-white hover:bg-[#C19552]/20 hover:scale-110 active:scale-95"
                }`}
                aria-label={isNavExpanded ? "Collapse pages" : "Show more pages"}
              >
                <MoreHorizontal className="w-3.5 h-3.5 stroke-[1.75]" />

                {/* Floating Luxury Tooltip */}
                <div className="absolute left-full ml-2.5 px-2.5 py-1 rounded-lg bg-black/95 text-white text-[11px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 backdrop-blur-md">
                  {isNavExpanded ? "Show Fewer Pages" : "More Pages"}
                </div>
              </button>

              {/* Secondary Pages (Expanded by 3 dots click or when active) */}
              <AnimatePresence>
                {isNavExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center gap-1.5 overflow-hidden"
                  >
                    {secondaryNavItems.map((item) => {
                      const isActive = location.pathname.startsWith(item.to);
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`group relative flex items-center justify-center w-7.5 h-7.5 md:w-8 md:h-8 rounded-full transition-all duration-200 ${
                            isActive
                              ? "bg-[#C19552] text-black shadow-[0_0_12px_rgba(193,149,82,0.6)] scale-105 font-bold"
                              : "text-[#C19552]/80 hover:text-white hover:bg-[#C19552]/20 hover:scale-110 active:scale-95"
                          }`}
                          aria-label={item.label}
                        >
                          <Icon className="w-3.5 h-3.5 stroke-[1.75]" />

                          {/* Floating Luxury Tooltip */}
                          <div className="absolute left-full ml-2.5 px-2.5 py-1 rounded-lg bg-black/95 text-white text-[11px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 flex items-center gap-1.5 backdrop-blur-md">
                            <span>{item.label}</span>
                            {isActive && (
                              <span className="w-1 h-1 rounded-full bg-[#C19552] shadow-[0_0_6px_rgba(193,149,82,0.9)]" />
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Subtle Horizontal Accent Line */}
              <div className="w-4 h-px bg-[#C19552]/30 my-0.5" />

              {/* Eye Button: Hides the Capsule Sidebar */}
              <button
                onClick={hideSidebar}
                className="group relative flex items-center justify-center w-7.5 h-7.5 md:w-8 md:h-8 rounded-full text-[#C19552]/70 hover:text-white hover:bg-[#C19552]/20 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                aria-label="Hide Admin Navigation"
                title="Hide Admin Navigation"
              >
                <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" />

                {/* Tooltip for Hide Button */}
                <div className="absolute left-full ml-2.5 px-2.5 py-1 rounded-lg bg-black/95 text-white text-[11px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 backdrop-blur-md">
                  Hide Admin Navigation
                </div>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Financials Sub-Sidebar Capsule (shown when Financials or Forecasting section is active) */}
      <AnimatePresence>
        {!isSidebarHidden && isFinancialsActive && (
          <motion.aside
            aria-label="Financials sub-navigation"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed left-12 md:left-15 top-1/2 -translate-y-1/2 z-50 select-none hidden md:block"
          >
            <div className="rounded-full bg-[#141416]/95 backdrop-blur-2xl p-1 md:p-1.5 flex flex-col items-center gap-1.5 shadow-[0_10px_35px_rgba(0,0,0,0.9),0_0_18px_rgba(193,149,82,0.18)] border border-[#C19552]/40">
              {FINANCIAL_SUB_ITEMS.map((sub) => {
                const isSubActive =
                  location.pathname.startsWith("/234admin234/financials") &&
                  (currentTab === sub.tab || (!currentTab && sub.tab === "dashboard"));

                const Icon = sub.icon;

                return (
                  <Link
                    key={sub.label}
                    to={sub.to as any}
                    search={{ tab: sub.tab } as any}
                    className={`group relative flex items-center justify-center w-7.5 h-7.5 md:w-8 md:h-8 rounded-full transition-all duration-200 ${
                      isSubActive
                        ? "bg-[#C19552] text-black shadow-[0_0_12px_rgba(193,149,82,0.6)] scale-105 font-bold"
                        : "text-[#C19552]/80 hover:text-white hover:bg-[#C19552]/20 hover:scale-110 active:scale-95"
                    }`}
                    aria-label={sub.label}
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[1.75]" />

                    {/* Floating Luxury Tooltip */}
                    <div className="absolute left-full ml-2.5 px-2.5 py-1 rounded-lg bg-black/95 text-white text-[11px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-[#C19552]/35 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 flex items-center gap-1.5 backdrop-blur-md">
                      <span>{sub.label}</span>
                      {isSubActive && (
                        <span className="w-1 h-1 rounded-full bg-[#C19552] shadow-[0_0_6px_rgba(193,149,82,0.9)]" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Staff Mobile Slide-Out Drawer Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md md:hidden"
            />

            {/* Mobile Drawer Panel */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-[85%] max-w-[340px] bg-[#0d0d10] border-r border-white/15 shadow-2xl flex flex-col md:hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#131316]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] font-serif font-bold text-sm">
                    V
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-white text-sm tracking-wide">
                      VAROTY Staff
                    </h3>
                    <p className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider">
                      Control Console
                    </p>
                  </div>
                </div>

                <button
                  onClick={closeMobileMenu}
                  className="p-2 rounded-xl text-white/60 hover:text-white bg-white/5 border border-white/10"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Logged in User Banner */}
              <div className="mx-4 mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="label text-[9px] text-[#D4AF37] uppercase tracking-widest block">
                    Active Session
                  </span>
                  <p className="text-xs font-mono text-white truncate mt-0.5">
                    {userEmail || "Admin Staff"}
                  </p>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
              </div>

              {/* Mobile Staff Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
                <p className="px-3 text-[10px] font-mono uppercase tracking-widest text-white/40 mb-2">
                  Console Sections
                </p>

                {ADMIN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/234admin234"
                      ? location.pathname === "/234admin234" || location.pathname === "/234admin234/"
                      : location.pathname.startsWith(item.to);

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMobileMenu}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? "bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold shadow-lg shadow-[#D4AF37]/20"
                          : "text-white/70 hover:text-white hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-black" : "text-[#D4AF37]"}`} />
                        <span>{item.label}</span>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-50 ${isActive ? "text-black" : "text-white/30"}`} />
                    </Link>
                  );
                })}
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-white/10 space-y-2.5 bg-[#08080a]">
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobileMenu}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>View Live Storefront</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>

                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 min-h-screen overflow-y-auto transition-all duration-300 ${leftPad}`}>
        <Outlet />
      </div>
    </div>
  );
}


