import { useEffect, useSyncExternalStore } from "react";
import { fetchAllActiveProducts, products as staticProducts, type Product, type ProductSyncPatch } from "@/lib/products";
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

function applyProductPatch(patch?: ProductSyncPatch) {
  if (!patch || (!patch.id && !patch.slug)) return;
  const match = (p: Product) =>
    (patch.id !== undefined && p.id === patch.id) ||
    (patch.slug !== undefined && p.slug === patch.slug);

  if (patch.deleted) {
    snapshot = {
      ...snapshot,
      products: snapshot.products.filter((p) => !match(p)),
    };
    emit();
    return;
  }

  let changed = false;
  const nextProducts = snapshot.products.map((p) => {
    if (!match(p)) return p;
    changed = true;
    return {
      ...p,
      ...(patch.stock !== undefined ? { stock: patch.stock } : {}),
      ...(patch.sold_out !== undefined ? { soldOut: patch.sold_out } : {}),
      ...(patch.best_seller !== undefined ? { bestSeller: patch.best_seller } : {}),
      ...(patch.new_arrival !== undefined ? { newArrival: patch.new_arrival } : {}),
      ...(patch.price !== undefined ? { price: patch.price } : {}),
      ...(patch.image_url !== undefined && patch.image_url ? { image: patch.image_url } : {}),
    };
  });

  if (changed) {
    snapshot = { ...snapshot, products: nextProducts };
    emit();
  }
}

function setupSharedSync() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  let channel: ReturnType<typeof supabase.channel> | null = null;
  try {
    const channelName = `public:products-shared-${Math.random().toString(36).slice(2, 10)}`;
    channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        (payload) => {
          const row = (payload.new || payload.old) as Record<string, unknown> | undefined;
          if (row && payload.eventType === "UPDATE") {
            applyProductPatch({
              id: typeof row["id"] === "string" ? row["id"] : undefined,
              slug: typeof row["slug"] === "string" ? row["slug"] : undefined,
              stock: typeof row["stock"] === "number" ? row["stock"] : undefined,
              sold_out: typeof row["sold_out"] === "boolean" ? row["sold_out"] : undefined,
              best_seller: typeof row["best_seller"] === "boolean" ? row["best_seller"] : undefined,
              new_arrival: typeof row["new_arrival"] === "boolean" ? row["new_arrival"] : undefined,
              price: typeof row["price"] === "number" ? row["price"] : undefined,
              image_url: typeof row["image_url"] === "string" ? row["image_url"] : undefined,
            });
          } else if (row && payload.eventType === "DELETE") {
            applyProductPatch({
              id: typeof row["id"] === "string" ? row["id"] : undefined,
              slug: typeof row["slug"] === "string" ? row["slug"] : undefined,
              deleted: true,
            });
          }
          void loadProducts(true);
        },
      )
      .subscribe();
  } catch {
    channel = null;
  }

  const onLocalUpdate = (ev: Event) => {
    const detail = (ev as CustomEvent<ProductSyncPatch | undefined>).detail;
    applyProductPatch(detail);
    void loadProducts(true);
  };
  window.addEventListener("varoty:products-updated", onLocalUpdate);

  let bc: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      bc = new BroadcastChannel("varoty-products");
      bc.onmessage = (ev: MessageEvent<{ patch?: ProductSyncPatch }>) => {
        applyProductPatch(ev.data?.patch);
        void loadProducts(true);
      };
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
    if (channel) {
      try {
        void supabase.removeChannel(channel);
      } catch {
        // Ignore cleanup errors
      }
    }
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
