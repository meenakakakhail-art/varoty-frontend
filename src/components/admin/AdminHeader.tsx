import { Menu, Sparkles, ExternalLink } from "lucide-react";
import { useAdminMobileMenu } from "@/lib/admin-mobile-menu";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu?: () => void;
  actions?: React.ReactNode;
}

export function AdminHeader({ title, subtitle, onOpenMobileMenu, actions }: AdminHeaderProps) {
  const { toggle: toggleMobileMenu } = useAdminMobileMenu();
  const handleMenuClick = onOpenMobileMenu || toggleMobileMenu;

  return (
    <header className="shrink-0 border-b border-white/10 bg-[#0d0d0f]/90 backdrop-blur-md px-3.5 sm:px-6 md:px-8 py-3.5 sm:py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between gap-3 sm:gap-4 min-w-0">
        {/* Left: mobile menu + title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={handleMenuClick}
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-[#D4AF37] hover:text-white hover:bg-white/10 shrink-0"
            aria-label="Open staff portal menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg md:text-xl font-serif text-white font-medium tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[10px] sm:text-[11px] text-white/40 tracking-wide mt-0.5 truncate max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: actions + live store */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {actions}
          
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-medium text-[#D4AF37] bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 transition-all duration-200"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Live Store</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>
      </div>
    </header>
  );
}
