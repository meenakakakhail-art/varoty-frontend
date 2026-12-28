import { useEffect, useSyncExternalStore } from "react";
import { fetchAllActiveProducts, products as staticProducts, type Product } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";

type ProductsSnapshot = {
  products: Product[];
  loading: boolean;
  error: string | null;
};

let snapshot: ProductsSnapshot = {
  products: staticProducts,
  loading: false,
  error: null,
};

const listeners = new Set<() => void>();
let inFlightLoad: Promise<void> | null = null;
let lastFetchedAt = 0;
let initialized = false;
let subscriberCount = 0;
let cleanupRealtime: (() => void) | null = null;

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

async function loadProducts(force = false): Promise<void> {
  if (!force && lastFetchedAt > 0 && Date.now() - lastFetchedAt < 10_000) {
    return;
  }
  if (inFlightLoad) {
    return inFlightLoad;
  }

  if (lastFetchedAt === 0) {
    snapshot = { ...snapshot, loading: true, error: null };
    emit();
  }

  inFlightLoad = (async () => {
    try {
      const result = await fetchAllActiveProducts();
      lastFetchedAt = Date.now();
      snapshot = {
        products: result && result.length > 0 ? result : snapshot.products,
        loading: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      snapshot = { ...snapshot, loading: false, error: msg };
    } finally {
      inFlightLoad = null;
      emit();
    }
  })();

  return inFlightLoad;
}

function setupSharedSync() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  const channelName = `public:products-shared-${Math.random().toString(36).slice(2, 10)}`;
  const channel = supabase
    .channel(channelName)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "products" },
      () => {
        void loadProducts(true);
      },
    )
    .subscribe();

  const onLocalUpdate = () => void loadProducts(true);
  window.addEventListener("varoty:products-updated", onLocalUpdate);

  let bc: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      bc = new BroadcastChannel("varoty-products");
      bc.onmessage = () => void loadProducts(true);
    } catch {
      // Ignore BroadcastChannel errors
    }
  }

  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      void loadProducts(false);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  cleanupRealtime = () => {
    void supabase.removeChannel(channel);
    window.removeEventListener("varoty:products-updated", onLocalUpdate);
    document.removeEventListener("visibilitychange", onVisibility);
    bc?.close();
    initialized = false;
    cleanupRealtime = null;
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

/**
 * useProducts — VAROTY
 * Shared singleton store backed by a single deduplicated Supabase query,
 * one Realtime channel, and BroadcastChannel instant sync.
 */
export function useProducts() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    subscriberCount += 1;
    setupSharedSync();
    void loadProducts(false);

    return () => {
      subscriberCount -= 1;
      if (subscriberCount <= 0 && cleanupRealtime) {
        cleanupRealtime();
      }
    };
  }, []);

  return {
    products: state.products,
    loading: state.loading,
    error: state.error,
    refresh: () => loadProducts(true),
  };
}
