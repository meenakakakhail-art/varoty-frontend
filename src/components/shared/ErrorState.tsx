import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Link } from "@tanstack/react-router";

/**
 * ErrorState — VAROTY
 * Reusable error state for failed data fetches, network errors,
 * not-found items, and unexpected failures. Never exposes raw DB errors.
 */

interface ErrorStateProps {
  title?: string;
  message?: string;
  /** Provides a retry callback */
  onRetry?: () => void;
  /** Show a "Return Home" link */
  showHomeLink?: boolean;
  /** Dark variant for admin, light for public store */
  theme?: "dark" | "light";
}

export function ErrorState({
  title = "Something went wrong",
  message = "We encountered an unexpected error. Please try again.",
  onRetry,
  showHomeLink = false,
  theme = "dark",
}: ErrorStateProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={`flex flex-col items-center justify-center py-24 px-6 text-center ${
        isDark ? "text-white" : "text-black"
      }`}
      role="alert"
      aria-live="assertive"
    >
      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-7 w-7" strokeWidth={1.2} />
      </div>

      {/* Text */}
      <h3 className={`font-serif text-xl tracking-wide ${isDark ? "text-white/80" : "text-black"}`}>
        {title}
      </h3>

      <p className={`mt-2 max-w-xs text-sm leading-relaxed ${isDark ? "text-white/40" : "text-black/50"}`}>
        {message}
      </p>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-medium tracking-widest uppercase bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
        )}

        {showHomeLink && (
          <Link
            to="/"
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-medium tracking-widest uppercase border transition-colors ${
              isDark
                ? "border-white/20 text-white/60 hover:text-white hover:bg-white/5"
                : "border-black/20 text-black/60 hover:text-black hover:bg-black/5"
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            Return Home
          </Link>
        )}
      </div>
    </div>
  );
}
