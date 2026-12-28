import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Home",    to: "/" },
  { label: "Shop",    to: "/shop" },
  { label: "About",   to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Custom Fragrance", to: "/wishlist" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count, setSearchOpen } = useShop();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const overHero = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const light = overHero && !scrolled && !mobileOpen; // white text over dark hero

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700",
          scrolled || mobileOpen
            ? "border-b bg-white/85 backdrop-blur-xl"
            : overHero
              ? "border-b border-transparent bg-transparent"
              : "border-b bg-white",
        )}
      >
        <div className="mx-auto flex h-[64px] sm:h-[74px] w-full max-w-[1800px] items-center justify-between px-3 sm:px-6 md:px-12">
          {/* Left Brand Logo & Navigation */}
          <div className="flex items-center gap-6 lg:gap-12 min-w-0">
            <Link
              to="/"
              className={cn(
                "display text-[19px] sm:text-[28px] md:text-[32px] font-bold tracking-[0.16em] sm:tracking-[0.24em] transition-colors duration-500 whitespace-nowrap",
                light ? "text-white" : "text-ink",
              )}
            >
              VAROTY
            </Link>

            <nav className="hidden items-center gap-8 lg:flex">
              {nav.map((item) => (
                <Link
                  key={item.to}
                  to={item.to as any}
                  className={cn(
                    "nav-link label transition-colors duration-500 text-xs tracking-widest uppercase",
                    light ? "text-white/90 hover:text-champagne" : "text-ink/80 hover:text-champagne",
                  )}
                  activeProps={{ className: "text-champagne font-semibold" }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Navigation Controls */}
          <div
            className={cn(
              "flex items-center gap-1 sm:gap-3 transition-colors duration-500",
              light ? "text-white" : "text-ink",
            )}
          >
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="hover:text-champagne transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <Search className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" strokeWidth={1.2} />
            </button>

            <Link
              to="/account"
              aria-label="Account"
              className="hover:text-champagne transition-colors p-2 min-h-[44px] min-w-[44px] hidden sm:flex items-center justify-center"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.2} />
            </Link>

            <Link
              to="/cart"
              aria-label="Cart"
              className="relative flex items-center gap-1.5 hover:text-champagne transition-colors p-2 min-h-[44px] min-w-[44px] justify-center"
            >
              <ShoppingBag className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" strokeWidth={1.2} />
              <span className="hidden sm:inline label text-xs uppercase tracking-wider">Cart</span>
              {count > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-champagne text-[10px] font-bold text-black px-1">
                  {count}
                </span>
              )}
            </Link>

            {/* Mobile hamburger */}
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden hover:text-champagne transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-[22px] w-[22px]" strokeWidth={1.4} />
              ) : (
                <Menu className="h-[22px] w-[22px]" strokeWidth={1.4} />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />

            {/* Menu panel */}
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-[64px] sm:top-[74px] max-h-[calc(100svh-64px)] sm:max-h-[calc(100svh-74px)] overflow-y-auto bg-white border-b shadow-xl shadow-black/10"
            >
              <div className="flex flex-col px-6 py-6 space-y-1">
                {nav.map((item, i) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      to={item.to as any}
                      onClick={() => setMobileOpen(false)}
                      className="block py-3.5 text-sm uppercase tracking-[0.2em] text-ink/80 transition-colors hover:text-champagne border-b border-hairline last:border-0"
                      activeProps={{ className: "text-champagne font-semibold" }}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}

                {/* Account link for mobile (hidden in header icons on small) */}
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + nav.length * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 py-3.5 text-sm uppercase tracking-[0.2em] text-ink/80 transition-colors hover:text-champagne sm:hidden"
                  >
                    <User className="h-4 w-4" strokeWidth={1.4} />
                    Account
                  </Link>
                </motion.div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
