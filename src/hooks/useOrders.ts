import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Order } from "@/types/order";

interface UseOrdersOptions {
  /** Limit the number of orders returned */
  limit?: number;
  /** Filter by status */
  status?: string;
  /** Whether to auto-fetch on mount */
  autoFetch?: boolean;
}

/**
 * useOrders — VAROTY Admin
 * React hook that fetches orders from Supabase with loading/error state.
 * Admin-only — this hook should only be used inside admin-authenticated routes.
 *
 * Usage:
 *   const { orders, loading, error, refresh } = useOrders({ limit: 20 });
 */
export function useOrders({
  limit,
  status,
  autoFetch = true,
}: UseOrdersOptions = {}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (status) {
        query = query.eq("status", status);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: dbError } = await query;

      if (dbError) throw dbError;
      setOrders((data as Order[]) ?? []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load orders";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [limit, status]);

  useEffect(() => {
    if (autoFetch) load();
  }, [load, autoFetch]);

  return {
    orders,
    loading,
    error,
    totalCount: orders.length,
    /** Manually trigger a re-fetch */
    refresh: load,
  };
}
