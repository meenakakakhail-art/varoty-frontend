import { useEffect, useState } from "react";

/**
 * useMediaQuery — VAROTY
 * Reacts to CSS media queries for responsive logic in components.
 *
 * Usage:
 *   const isDesktop = useMediaQuery("(min-width: 1024px)");
 *   const isMobile  = useMediaQuery("(max-width: 767px)");
 *
 * Pre-defined breakpoints available via the exported helpers below.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mql = window.matchMedia(query);
    setMatches(mql.matches);

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

// ---------------------------------------------------------------------------
// Pre-defined VAROTY breakpoint helpers (mirror Tailwind breakpoints)
// ---------------------------------------------------------------------------

/** sm: 640px+ */
export function useIsSm() {
  return useMediaQuery("(min-width: 640px)");
}

/** md: 768px+ */
export function useIsMd() {
  return useMediaQuery("(min-width: 768px)");
}

/** lg: 1024px+ */
export function useIsLg() {
  return useMediaQuery("(min-width: 1024px)");
}

/** xl: 1280px+ */
export function useIsXl() {
  return useMediaQuery("(min-width: 1280px)");
}

/** True when viewport is narrower than `md` (mobile) */
export function useIsMobile() {
  return useMediaQuery("(max-width: 767px)");
}
