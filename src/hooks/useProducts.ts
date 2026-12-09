import { useState, useEffect, useCallback } from "react";
import { fetchAllActiveProducts, products as staticProducts, type Product } from "@/lib/products";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

/**
 * useProducts — VAROTY
 * React hook that loads live products from Supabase and subscribes to
 * real-time DB changes, cross-tab BroadcastChannel updates, and window focus
 * so admin edits reflect immediately across all pages at runtime.
 */
export function useProducts() {
  const [data, setData] = useState<Product[]>(staticProducts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const result = await fetchAllActiveProducts();
      if (result) {
        setData(result);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);

    // 1. Supabase Realtime subscription for live updates from any admin session
    let channel: ReturnType<typeof supabase.channel> | null = null;
    if (isSupabaseConfigured()) {
      try {
        const channelName = `public:products-live-${Math.random().toString(36).slice(2, 10)}`;
        channel = supabase
          .channel(channelName)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "products" },
            () => {
              load(true);
            },
          )
          .subscribe();
      } catch (err) {
        console.warn("Could not subscribe to Supabase products channel:", err);
      }
    }

    // 2. Same-browser instant sync via BroadcastChannel + custom window event
    const onLocalUpdate = () => load(true);
    window.addEventListener("varoty:products-updated", onLocalUpdate);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("varoty-products");
        bc.onmessage = () => load(true);
      } catch {
        // Ignore BroadcastChannel errors
      }
    }

    // 3. Re-sync when tab regains focus
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        load(true);
      }
    };
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
      window.removeEventListener("varoty:products-updated", onLocalUpdate);
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      bc?.close();
    };
  }, [load]);

  return {
    products: data,
    loading,
    error,
    /** Manually trigger a re-fetch */
    refresh: () => load(false),
  };
}
