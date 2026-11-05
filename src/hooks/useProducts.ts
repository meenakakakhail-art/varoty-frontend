import { useState, useEffect, useCallback } from "react";
import { fetchAllActiveProducts, products as staticProducts, type Product } from "@/lib/products";

/**
 * useProducts — VAROTY
 * React hook that loads live products from Supabase,
 * falling back to the static product list if the DB fetch fails.
 *
 * Usage:
 *   const { products, loading, error, refresh } = useProducts();
 */
export function useProducts() {
  const [data, setData] = useState<Product[]>(staticProducts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAllActiveProducts();
      if (result && result.length > 0) {
        setData(result);
      }
      // If Supabase returns nothing, keep the static fallback silently
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
      // Keep static fallback on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    products: data,
    loading,
    error,
    /** Manually trigger a re-fetch */
    refresh: load,
  };
}
