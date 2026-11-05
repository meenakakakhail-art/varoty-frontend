import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, 
  Sparkles, 
  ShoppingCart, 
  Heart, 
  Compass, 
  Mail, 
  User, 
  EyeOff,
  Eye
} from "lucide-react";
import { useShop } from "@/lib/shop-store";

export function FloatingSidebar() {
  const location = useLocation();
  const { count } = useShop();
  const [hidden, setHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const showSidebar = () => {
    lastScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;
    setHidden(false);
  };

  // Reset to visible when navigating to a new route
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setHidden(false);
  }, [location.pathname]);

  // Hide sidebar when user slides up or down (scroll, wheel, or touch)
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollYRef.current) > 25) {
        setHidden(true);
        lastScrollYRef.current = currentScrollY;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 15) {
        setHidden(true);
        lastScrollYRef.current = window.scrollY;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        touchStartYRef.current = touch.clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touchStartYRef.current !== null && touch) {
        const deltaY = Math.abs(touch.clientY - touchStartYRef.current);
        if (deltaY > 20) {
          setHidden(true);
          lastScrollYRef.current = window.scrollY;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  // Navigation items matching exact pages with accurate luxury icons
  const navItems = [
    { 
      label: "Home",        
      to: "/", 
      icon: Home,
      exact: true 
    },
    { 
      label: "Shop",        
      to: "/shop", 
      icon: Sparkles
    },
    { 
      label: "Cart",  
      to: "/cart", 
      icon: ShoppingCart,
      badge: count > 0 ? count : null
    },
    { 
      label: "Custom Fragrance",    
      to: "/wishlist", 
      icon: Heart
    },
    { 
      label: "About", 
      to: "/about", 
      icon: Compass
    },
    { 
      label: "Contact", 
      to: "/contact", 
      icon: Mail
    },
    { 
      label: "Account",     
      to: "/account", 
      icon: User
    },
  ];

  const isActive = (to: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === to;
    }
    return location.pathname.startsWith(to) && to !== "/";
  };

  return (
    <>
      {/* Reopen / Unhide Tab when sidebar is swiped left */}
      <AnimatePresence>
        {hidden && (
          <motion.button
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={showSidebar}
            aria-label="Show navigation"
            className="group fixed left-0 top-1/2 -translate-y-1/2 z-50 select-none hidden md:flex items-center justify-center py-1.5 px-1.5 rounded-r-xl bg-black/90 backdrop-blur-xl border border-l-0 border-champagne/40 text-champagne/80 hover:text-champagne hover:bg-black shadow-[0_6px_20px_rgba(0,0,0,0.8),0_0_12px_rgba(193,149,82,0.25)] transition-all duration-200 hover:pr-2.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 stroke-[1.75]" />
            <div className="absolute left-full ml-2 px-2 py-0.5 rounded-md bg-black/95 text-white text-[10.5px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-champagne/30 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 backdrop-blur-md">
              Show Navigation
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Floating Capsule Sidebar */}
      <AnimatePresence>
        {!hidden && (
          <motion.aside 
            aria-label="Quick navigation"
            initial={{ x: -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed left-2 md:left-3 top-1/2 -translate-y-1/2 z-50 select-none hidden md:block"
          >
            {/* Ultra-Compact Luxury Obsidian & Champagne Gold Capsule Bar */}
            <div className="rounded-full bg-black/85 backdrop-blur-2xl p-1 md:p-1.5 flex flex-col items-center gap-1 shadow-[0_6px_28px_rgba(0,0,0,0.85),0_0_16px_rgba(193,149,82,0.16)] border border-champagne/30">
              {navItems.map((item) => {
                const active = isActive(item.to, item.exact);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.to}
                    to={item.to as any}
                    className={`group relative flex items-center justify-center w-7 h-7 md:w-[30px] md:h-[30px] rounded-full transition-all duration-200 ${
                      active
                        ? "bg-champagne text-black shadow-[0_0_12px_rgba(193,149,82,0.6)] scale-105 font-bold"
                        : "text-champagne/70 hover:text-champagne hover:bg-champagne/15 hover:scale-110 active:scale-95"
                    }`}
                    aria-label={item.label}
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[1.65]" />

                    {/* Badge for cart count if present */}
                    {item.badge && (
                      <span className={`absolute -top-1 -right-1 flex h-3 min-w-[12px] items-center justify-center rounded-full text-[7.5px] font-bold px-0.5 transition-all ${
                        active 
                          ? "bg-black text-champagne border border-champagne" 
                          : "bg-champagne text-black border border-black shadow-[0_0_4px_rgba(193,149,82,0.8)]"
                      }`}>
                        {item.badge}
                      </span>
                    )}

                    {/* Floating Tooltip with matching luxury aesthetic */}
                    <div className="absolute left-full ml-2 px-2 py-0.5 rounded-md bg-black/95 text-white text-[10.5px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-champagne/30 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 flex items-center gap-1 backdrop-blur-md">
                      <span>{item.label}</span>
                      {active && (
                        <span className="w-1 h-1 rounded-full bg-champagne shadow-[0_0_4px_rgba(193,149,82,0.9)]" />
                      )}
                    </div>
                  </Link>
                );
              })}

              {/* Subtle divider */}
              <div className="w-3 h-px bg-champagne/25 my-0.5" />

              {/* Eye Button: Swipes left and hides the sidebar */}
              <button
                onClick={() => setHidden(true)}
                className="group relative flex items-center justify-center w-7 h-7 md:w-[30px] md:h-[30px] rounded-full text-champagne/60 hover:text-champagne hover:bg-champagne/15 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                aria-label="Hide Sidebar"
                title="Hide Sidebar"
              >
                <EyeOff className="w-3.5 h-3.5 stroke-[1.65]" />

                {/* Tooltip for Hide Button */}
                <div className="absolute left-full ml-2 px-2 py-0.5 rounded-md bg-black/95 text-white text-[10.5px] font-medium tracking-wide whitespace-nowrap shadow-2xl border border-champagne/30 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 z-50 backdrop-blur-md">
                  Hide Navigation
                </div>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
