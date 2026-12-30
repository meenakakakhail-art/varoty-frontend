import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getAdminProducts, deleteAdminProduct } from "@/lib/admin.functions";
import { notifyProductsUpdated } from "@/lib/products";
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  AlertTriangle,
  Filter,
  Loader2
} from "lucide-react";
import { formatPrice, localImages } from "@/lib/products";
import { toast } from "sonner";

import { AdminProductsSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/234admin234/products/")({
  head: () => ({
    meta: [{ title: "Product Inventory & Catalog — VAROTY Admin" }],
  }),
  component: AdminProductsPage,
});

let cachedAdminProducts: any[] | null = null;

function AdminProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>(cachedAdminProducts ?? []);
  const [loading, setLoading] = useState(!cachedAdminProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProductsList = async (silent = false) => {
    try {
      if (!silent && !cachedAdminProducts) setLoading(true);
      const data = await getAdminProducts();
      const list = data || [];
      cachedAdminProducts = list;
      setProducts(list);
    } catch (err: any) {
      console.error("Failed to load products:", err);
      if (!silent && !cachedAdminProducts) {
        toast.error(err.message || "Failed to load products");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProductsList(Boolean(cachedAdminProducts));

    const onLocalUpdate = () => void fetchProductsList(true);
    window.addEventListener("varoty:products-updated", onLocalUpdate);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("varoty-products");
        bc.onmessage = () => void fetchProductsList(true);
      } catch {
        // Ignore BroadcastChannel errors
      }
    }

    return () => {
      window.removeEventListener("varoty:products-updated", onLocalUpdate);
      bc?.close();
    };
  }, []);

  if (loading) {
    return <AdminProductsSkeleton />;
  }

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteAdminProduct({ data: id });
      toast.success(`Product "${name}" deleted`);
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        cachedAdminProducts = next;
        return next;
      });
      notifyProductsUpdated({ id, deleted: true });
    } catch (err: any) {
      toast.error(err.message || "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.family?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = 
      statusFilter === "all" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Fragrance Catalog"
        actions={
          statusFilter !== "draft" && statusFilter !== "archived" ? (
            <Link
              to="/234admin234/products/add"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase flex items-center gap-2 hover:opacity-90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Fragrance</span>
            </Link>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {/* Filter Controls Bar */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, slug, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-white/40" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#1c1c21] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">All Statuses ({products.length})</option>
              <option value="active">Active (Visible)</option>
              <option value="draft">Drafts</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
              <p className="text-xs font-mono">Loading inventory catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-24 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mx-auto">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {statusFilter === "draft"
                    ? "No draft fragrances found"
                    : statusFilter === "archived"
                    ? "No archived fragrances found"
                    : "No products found"}
                </p>
                <p className="text-xs text-white/40 mt-1">
                  {searchQuery
                    ? "Try refining your search keyword"
                    : statusFilter === "draft"
                    ? "Products saved as drafts will appear here"
                    : statusFilter === "archived"
                    ? "Archived products will appear here"
                    : "Get started by adding your first product"}
                </p>
              </div>
              {statusFilter !== "draft" && statusFilter !== "archived" && (
                <Link
                  to="/234admin234/products/add"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Fragrance</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto overflow-y-auto max-h-[445px]" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}>
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#131316] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category & Gender</th>
                    <th className="px-6 py-4">Price (PKR)</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredProducts.map((p) => {
                    const img = p.image_url || localImages[p.slug] || "";
                    const isLowStock = (p.stock ?? 100) < 15;

                    return (
                      <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                        {/* Product Image & Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shrink-0 p-1">
                              {img ? (
                                <img src={img} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-contain" />
                              ) : (
                                <Package className="w-5 h-5 text-white/20" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-serif font-bold text-white text-sm">
                                  {p.name}
                                </span>
                                {p.best_seller && (
                                  <span className="text-[9px] font-mono uppercase bg-[#D4AF37]/20 text-[#D4AF37] px-1.5 py-0.5 rounded border border-[#D4AF37]/30">
                                    Best Seller
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-white/50 truncate max-w-xs mt-0.5 font-sans">
                                {p.family || p.tagline || p.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category & Gender */}
                        <td className="px-6 py-4">
                          <p className="text-white font-medium">{p.category || "Fragrance"}</p>
                          <p className="text-[11px] text-white/40 capitalize">{p.gender || "Unisex"} · {p.concentration || "EdP"}</p>
                        </td>

                        {/* Price */}
                        <td className="px-6 py-4 font-mono">
                          <p className="text-white font-semibold">{formatPrice(p.price)}</p>
                          {p.compare_at && (
                            <p className="text-[10px] text-white/40 line-through">
                              {formatPrice(p.compare_at)}
                            </p>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            {isLowStock && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                            <span className={`font-mono text-xs font-medium ${isLowStock ? "text-amber-400" : "text-white"}`}>
                              {p.stock ?? 100} units
                            </span>
                          </div>
                          {p.sold_out && (
                            <span className="text-[9px] font-mono text-rose-400 uppercase">
                              Marked Sold Out
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase border ${
                              p.status === "active"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : p.status === "draft"
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                : "bg-white/5 text-white/40 border-white/10"
                            }`}
                          >
                            {p.status || "Active"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={`/product/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Preview on Store"
                              className="p-2 rounded-lg text-white/40 hover:text-[#D4AF37] hover:bg-white/5 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </a>

                            <Link
                              to="/234admin234/products/edit/$id"
                              params={{ id: p.id }}
                              title="Edit Details"
                              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>

                            <button
                              onClick={() => handleDelete(p.id, p.name)}
                              disabled={deletingId === p.id}
                              title="Delete Product"
                              className="p-2 rounded-lg text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                            >
                              {deletingId === p.id ? (
                                <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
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
      </div>
    </div>
  );
}
