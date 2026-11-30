import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CouponForm } from "@/components/admin/CouponForm";
import { getAdminCoupons, deleteAdminCoupon, saveAdminCoupon } from "@/lib/admin.functions";
import { 
  Tag, 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Percent, 
  DollarSign, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  Loader2
} from "lucide-react";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";

import { AdminCouponsSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/234admin234/coupons")({
  head: () => ({
    meta: [{ title: "Promotions & Discount Codes — VAROTY Admin" }],
  }),
  component: AdminCouponsPage,
});

function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCouponsList = async () => {
    try {
      setLoading(true);
      const data = await getAdminCoupons();
      setCoupons(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouponsList();
  }, []);

  if (loading) {
    return <AdminCouponsSkeleton />;
  }

  const handleDelete = async (id: string, code: string) => {
    if (!window.confirm(`Delete coupon code "${code}"?`)) return;

    setDeletingId(id);
    try {
      await deleteAdminCoupon({ data: id });
      toast.success(`Coupon "${code}" deleted`);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete coupon");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (coupon: any) => {
    try {
      const updated = {
        ...coupon,
        is_active: !coupon.is_active,
      };
      await saveAdminCoupon({ data: updated });
      toast.success(`Coupon "${coupon.code}" ${updated.is_active ? "activated" : "deactivated"}`);
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, is_active: updated.is_active } : c))
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (coupon: any) => {
    setEditingCoupon(coupon);
    setIsFormOpen(true);
  };

  const filteredCoupons = coupons.filter((c) =>
    c.code?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Promotions & Coupons"
        subtitle="Manage campaign discount vouchers and VIP rewards"
        actions={
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase flex items-center gap-2 hover:opacity-90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Coupon</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {/* Search Bar */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search coupon code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <span className="text-xs font-mono text-white/40 hidden sm:inline">
            {filteredCoupons.length} Active Vouchers
          </span>
        </div>

        {/* Coupons Table */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
              <p className="text-xs font-mono">Loading active promo codes...</p>
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="py-24 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mx-auto">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">No coupons available</p>
                <p className="text-xs text-white/40 mt-1">Create your first promotion code to reward clients</p>
              </div>
              <button
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Coupon</span>
              </button>
            </div>
          ) : (
            <div>
              {/* Fixed header */}
              <table className="w-full text-left text-xs table-fixed">
                <colgroup>
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "13%" }} />
                  <col style={{ width: "13%" }} />
                  <col style={{ width: "17%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "11%" }} />
                </colgroup>
                <thead className="bg-white/[0.02] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Promo Code</th>
                    <th className="px-6 py-4">Discount</th>
                    <th className="px-6 py-4">Min. Order</th>
                    <th className="px-6 py-4">Redemptions</th>
                    <th className="px-6 py-4">Expiry Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
              </table>
              {/* Scrollable body — fixed to 5 rows height (~280px) */}
              <div
                className="overflow-y-auto overflow-x-hidden"
                style={{ maxHeight: "280px", scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
              >
                <table className="w-full text-left text-xs table-fixed">
                  <colgroup>
                    <col style={{ width: "20%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "17%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "11%" }} />
                  </colgroup>
                  <tbody className="divide-y divide-white/5">
                    {filteredCoupons.map((c) => {
                      const isExpired = c.expiry_date && new Date(c.expiry_date) < new Date();

                      return (
                        <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                          {/* Code */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37]">
                                <Tag className="w-3.5 h-3.5" />
                              </div>
                              <span className="font-mono font-bold text-white text-sm tracking-wider truncate">
                                {c.code}
                              </span>
                            </div>
                          </td>

                          {/* Discount */}
                          <td className="px-6 py-4 font-mono font-medium">
                            {c.discount_type === "percentage" ? (
                              <span className="text-emerald-400 font-semibold">{c.discount_value}% OFF</span>
                            ) : (
                              <span className="text-emerald-400 font-semibold">{formatPrice(c.discount_value)} OFF</span>
                            )}
                          </td>

                          {/* Min Purchase */}
                          <td className="px-6 py-4 font-mono text-white/70">
                            {c.min_purchase_amount ? formatPrice(c.min_purchase_amount) : "None"}
                          </td>

                          {/* Redemptions */}
                          <td className="px-6 py-4 font-mono text-white/70">
                            <span>{c.times_used ?? 0}</span>
                            {c.usage_limit && <span className="text-white/40"> / {c.usage_limit}</span>}
                          </td>

                          {/* Expiry */}
                          <td className="px-6 py-4 font-mono">
                            {c.expiry_date ? (
                              <span className={isExpired ? "text-rose-400" : "text-white/70"}>
                                {new Date(c.expiry_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                                {isExpired && " (Expired)"}
                              </span>
                            ) : (
                              <span className="text-white/40">Never</span>
                            )}
                          </td>

                          {/* Status Switch */}
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleToggleActive(c)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase border transition-colors flex items-center gap-1.5 ${
                                c.is_active && !isExpired
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20"
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${c.is_active && !isExpired ? "bg-emerald-400" : "bg-rose-400"}`} />
                              <span>{c.is_active && !isExpired ? "Active" : "Disabled"}</span>
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEdit(c)}
                                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                                title="Edit Coupon"
                              >
                                <Edit className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDelete(c.id, c.code)}
                                disabled={deletingId === c.id}
                                className="p-2 rounded-lg text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                                title="Delete Coupon"
                              >
                                {deletingId === c.id ? (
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
            </div>
          )}
        </div>
      </div>

      {/* Modal Coupon Form */}
      <CouponForm
        isOpen={isFormOpen}
        initialData={editingCoupon}
        onClose={() => setIsFormOpen(false)}
        onSaved={fetchCouponsList}
      />
    </div>
  );
}
