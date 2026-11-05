import { type LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";

/**
 * EmptyState — VAROTY
 * Reusable empty state for when a data list has no items.
 * Covers: no products, no orders, no customers, no search results, etc.
 */

interface EmptyStateAction {
  label: string;
  /** Navigates to an internal route */
  to?: string;
  /** Calls a function (e.g. clear filters, refresh) */
  onClick?: () => void;
  variant?: "primary" | "outline";
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actions?: EmptyStateAction[];
  /** Dark variant for admin, light for public store */
  theme?: "dark" | "light";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  theme = "dark",
}: EmptyStateProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={`flex flex-col items-center justify-center py-24 px-6 text-center ${
        isDark ? "text-white" : "text-black"
      }`}
      role="status"
      aria-label={title}
    >
      {/* Icon container */}
      {Icon && (
        <div
          className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border ${
            isDark
              ? "border-[#D4AF37]/20 bg-[#D4AF37]/5 text-[#D4AF37]/60"
              : "border-[#926F34]/20 bg-[#926F34]/5 text-[#926F34]/70"
          }`}
        >
          <Icon className="h-7 w-7" strokeWidth={1.2} />
        </div>
      )}

      {/* Text */}
      <h3
        className={`font-serif text-xl tracking-wide ${
          isDark ? "text-white/80" : "text-black"
        }`}
      >
        {title}
      </h3>

      {description && (
        <p
          className={`mt-2 max-w-xs text-sm leading-relaxed ${
            isDark ? "text-white/40" : "text-black/50"
          }`}
        >
          {description}
        </p>
      )}

      {/* Actions */}
      {actions && actions.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {actions.map((action) => {
            const isPrimary = action.variant !== "outline";
            const baseClass = `px-6 py-2.5 rounded-lg text-xs font-medium tracking-widest uppercase transition-all duration-200 ${
              isPrimary
                ? "bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black hover:opacity-90"
                : isDark
                  ? "border border-white/20 text-white/70 hover:text-white hover:bg-white/5"
                  : "border border-black/20 text-black/70 hover:text-black hover:bg-black/5"
            }`;

            if (action.to) {
              return (
                <Link key={action.label} to={action.to as any} className={baseClass}>
                  {action.label}
                </Link>
              );
            }

            return (
              <button key={action.label} onClick={action.onClick} className={baseClass}>
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
