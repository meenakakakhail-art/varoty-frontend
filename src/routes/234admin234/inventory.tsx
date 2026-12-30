import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Package, AlertTriangle, CheckCircle2, RefreshCw, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateAdminProductStock } from "@/lib/admin.functions";
import { notifyProductsUpdated } from "@/lib/products";

export const Route = createFileRoute("/234admin234/inventory")({
  head: () => ({
    meta: [{ title: "VAROTY — Inventory Management" }],
  }),
  component: InventoryPage,
});

type InventoryProduct = {
  id: string;
  name: string;
  slug: string;
  stock: number | null;
  sold_out: boolean | null;
  sizes: { ml: number; price: number; soldOut?: boolean }[] | null;
  status: string | null;
  price: number;
  category: string | null;
  gender: string | null;
};

function isProductSoldOut(p: InventoryProduct): boolean {
  const allSizesSoldOut =
    Array.isArray(p.sizes) && p.sizes.length > 0 && p.sizes.every((s) => Boolean(s.soldOut));
  return Boolean(p.sold_out) || p.stock === 0 || allSizesSoldOut;
}

function getStockStatus(p: InventoryProduct) {
  if (isProductSoldOut(p)) return "out";
  if (p.stock === null || p.stock === undefined) return "unknown";
  if (p.stock <= 5) return "low";
  return "ok";
}

const STATUS_STYLES: Record<string, string> = {
  ok: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  low: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  out: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  unknown: "bg-white/5 text-white/40 border-white/10",
};

const STATUS_LABELS: Record<string, string> = {
  ok: "In Stock",
  low: "Low Stock",
  out: "Out of Stock",
  unknown: "N/A",
};

import { AdminInventorySkeleton } from "@/components/shared/Skeleton";

let cachedInventory: InventoryProduct[] | null = null;

function InventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[]>(cachedInventory ?? []);
  const [loading, setLoading] = useState(!cachedInventory);
  const [error, setError] = useState<string | null>(null);
  const [draftStock, setDraftStock] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const item of cachedInventory ?? []) {
      initial[item.id] = item.stock ?? 0;
    }
    return initial;
  });
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = async (silent = false) => {
    if (!silent && !cachedInventory) setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from("products")
        .select("id, name, slug, stock, sold_out, sizes, status, price, category, gender")
        .order("name", { ascending: true });

      if (dbError) throw dbError;
      const list = (data as InventoryProduct[]) ?? [];
      cachedInventory = list;
      setProducts(list);
      const drafts: Record<string, number> = {};
      for (const item of list) {
        drafts[item.id] = item.stock ?? 0;
      }
      setDraftStock(drafts);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load inventory";
      setError(msg);
      if (!silent && !cachedInventory) toast.error("Failed to load inventory data");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleSaveStock = async (product: InventoryProduct) => {
    const nextStock = Math.max(0, Math.floor(Number(draftStock[product.id] ?? 0)));
    const prevProducts = products;
    const optimisticPatch = {
      id: product.id,
      slug: product.slug,
      stock: nextStock,
      sold_out: nextStock <= 0,
    };

    // Optimistic UI update + immediate storefront broadcast (<50ms)
    setSavingId(product.id);
    setProducts((prev) => {
      const next = prev.map((p) =>
        p.id === product.id ? { ...p, stock: nextStock, sold_out: nextStock <= 0 } : p,
      );
      cachedInventory = next;
      return next;
    });
    notifyProductsUpdated(optimisticPatch);

    try {
      await updateAdminProductStock({ data: { id: product.id, stock: nextStock } });
      notifyProductsUpdated(optimisticPatch);
      toast.success(`Updated "${product.name}" stock to ${nextStock} bottle(s)`);
    } catch (err: unknown) {
      // Roll back on failure
      cachedInventory = prevProducts;
      setProducts(prevProducts);
      notifyProductsUpdated({
        id: product.id,
        slug: product.slug,
        stock: product.stock ?? 0,
        sold_out: Boolean(product.sold_out),
      });
      const msg = err instanceof Error ? err.message : "Failed to update stock";
      toast.error(msg);
    } finally {
      setSavingId(null);
    }
  };

  useEffect(() => {
    load(false);

    let channel: ReturnType<typeof supabase.channel> | null = null;
    if (isSupabaseConfigured()) {
      try {
        const channelName = `admin:inventory-live-${Math.random().toString(36).slice(2, 10)}`;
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
        console.warn("Could not subscribe to inventory channel:", err);
      }
    }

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

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
      window.removeEventListener("varoty:products-updated", onLocalUpdate);
      bc?.close();
    };
  }, []);

  if (loading) {
    return <AdminInventorySkeleton />;
  }

  // Inventory summary counts
  const outOfStock = products.filter((p) => getStockStatus(p) === "out").length;
  const lowStock   = products.filter((p) => getStockStatus(p) === "low").length;
  const inStock    = products.filter((p) => getStockStatus(p) === "ok").length;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Inventory Management"
        subtitle="Monitor stock levels across your fragrance catalogue"
        actions={
          <button
            onClick={() => load(false)}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white text-xs font-medium tracking-wider transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-4 sm:space-y-6">

        {/* Summary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: "In Stock",     count: inStock,    color: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-emerald-500/5",  Icon: CheckCircle2 },
            { label: "Low Stock",    count: lowStock,   color: "text-amber-400",   border: "border-amber-500/20",   bg: "bg-amber-500/5",    Icon: AlertTriangle },
            { label: "Out of Stock", count: outOfStock, color: "text-rose-400",    border: "border-rose-500/20",    bg: "bg-rose-500/5",     Icon: Package },
          ].map(({ label, count, color, border, bg, Icon }) => (
            <div
              key={label}
              className={`rounded-2xl border ${border} ${bg} p-5 flex items-center gap-4`}
            >
              <div className={`p-2 rounded-xl bg-white/5 ${color}`}>
                <Icon className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <div>
                <p className={`text-2xl font-semibold ${color}`}>{loading ? "—" : count}</p>
                <p className="text-xs text-white/40 tracking-wide mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/[0.02]">
          {/* Table header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="text-sm font-medium text-white/80 tracking-wide">
              Product Stock Levels
            </h2>
            <span className="text-xs text-white/30 font-mono">
              {loading ? "Loading…" : `${products.length} products`}
            </span>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="p-4">
              <TableSkeleton rows={8} cols={5} />
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <ErrorState
              title="Could not load inventory"
              message="There was a problem fetching product stock data. Try refreshing."
              onRetry={() => load(false)}
            />
          )}

          {/* Empty state */}
          {!loading && !error && products.length === 0 && (
            <EmptyState
              icon={Package}
              title="No products found"
              description="Add products to your catalogue to track inventory levels."
              actions={[{ label: "Add Product", to: "/234admin234/products/add" }]}
            />
          )}

          {/* Data table */}
          {!loading && !error && products.length > 0 && (
            <div 
              className="overflow-x-auto overflow-y-auto max-h-[395px]"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
            >
              <table className="w-full text-sm" aria-label="Inventory table">
                <thead className="sticky top-0 z-10 bg-[#0e0e12] border-b border-white/10">
                  <tr className="text-[11px] font-mono tracking-widest uppercase text-white/40">
                    <th className="text-left px-6 py-3 font-medium">Product</th>
                    <th className="text-left px-4 py-3 font-medium">Category</th>
                    <th className="text-left px-4 py-3 font-medium">Gender</th>
                    <th className="text-right px-4 py-3 font-medium">Available Bottles</th>
                    <th className="text-right px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const stockStatus = getStockStatus(p);
                    const hasPartialOutOfStockSize =
                      Array.isArray(p.sizes) &&
                      p.sizes.some((s) => Boolean(s.soldOut)) &&
                      stockStatus !== "out";
                    const statusLabel =
                      stockStatus === "out"
                        ? p.sold_out && (p.stock ?? 0) > 0
                          ? "Sold Out"
                          : "Out of Stock"
                        : STATUS_LABELS[stockStatus];
                    return (
                      <tr
                        key={p.id}
                        className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-white/90 group-hover:text-white transition-colors">
                              {p.name}
                            </p>
                            <p className="text-xs text-white/30 font-mono mt-0.5">{p.slug}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-white/50 capitalize">{p.category ?? "—"}</td>
                        <td className="px-4 py-4 text-white/50 capitalize">{p.gender ?? "—"}</td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <input
                              type="number"
                              min={0}
                              aria-label={`Available bottles for ${p.name}`}
                              value={draftStock[p.id] ?? p.stock ?? 0}
                              onChange={(e) =>
                                setDraftStock((prev) => ({
                                  ...prev,
                                  [p.id]: Math.max(0, Number(e.target.value)),
                                }))
                              }
                              className={`w-20 bg-black/40 border border-white/15 rounded-lg px-2.5 py-1 text-right font-mono font-semibold text-sm focus:outline-none focus:border-[#D4AF37] ${
                                stockStatus === "out" ? "text-rose-400" :
                                stockStatus === "low" ? "text-amber-400" :
                                stockStatus === "ok"  ? "text-emerald-400" : "text-white/70"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveStock(p)}
                              disabled={savingId === p.id || (draftStock[p.id] ?? p.stock ?? 0) === (p.stock ?? 0)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/25 text-xs font-mono disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              {savingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                              <span>Save</span>
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider border ${STATUS_STYLES[stockStatus]}`}>
                              {statusLabel}
                            </span>
                            {hasPartialOutOfStockSize && (
                              <span className="text-[10px] font-mono text-amber-400">
                                Size(s) out of stock
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Guidance note */}
        {!loading && !error && products.length > 0 && (
          <p className="text-xs text-white/25 font-mono text-center pb-4">
            Stock quantities are managed on the{" "}
            <a href="/234admin234/products" className="text-[#D4AF37]/50 hover:text-[#D4AF37] underline underline-offset-2">
              Products
            </a>{" "}
            page. Low stock threshold: ≤ 5 units.
          </p>
        )}
      </div>
    </div>
  );
}
