import { useState } from "react";
import { X, Tag, Percent, DollarSign, Calendar, ShieldAlert, Loader2 } from "lucide-react";
import { saveAdminCoupon, type CouponFormInput } from "@/lib/admin.functions";
import { toast } from "sonner";

interface CouponFormProps {
  initialData?: any;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function CouponForm({ initialData, isOpen, onClose, onSaved }: CouponFormProps) {
  if (!isOpen) return null;

  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState(initialData?.code || "");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    initialData?.discount_type || "percentage"
  );
  const [discountValue, setDiscountValue] = useState<number>(
    initialData?.discount_value != null ? Number(initialData.discount_value) : 10
  );
  const [minPurchase, setMinPurchase] = useState<number>(
    initialData?.min_purchase_amount != null ? Number(initialData.min_purchase_amount) : 0
  );
  const [expiryDate, setExpiryDate] = useState<string>(
    initialData?.expiry_date ? (new Date(initialData.expiry_date).toISOString().split("T")[0] || "") : ""
  );
  const [usageLimit, setUsageLimit] = useState<number | undefined>(
    initialData?.usage_limit != null ? Number(initialData.usage_limit) : undefined
  );
  const [isActive, setIsActive] = useState<boolean>(
    initialData?.is_active != null ? Boolean(initialData.is_active) : true
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    setLoading(true);

    try {
      const payload: CouponFormInput = {
        id: initialData?.id,
        code: code.trim().toUpperCase(),
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_purchase_amount: Number(minPurchase),
        expiry_date: expiryDate ? new Date(expiryDate).toISOString() : null,
        usage_limit: usageLimit ? Number(usageLimit) : null,
        is_active: isActive,
      };

      await saveAdminCoupon({ data: payload });
      toast.success(`Coupon ${payload.code} saved successfully`);
      onSaved();
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save coupon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#131316] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
              <Tag className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-white">
              {initialData ? "Edit Coupon" : "Create New Coupon"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase text-white/70">
              Coupon Code *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. LUXURY10, VIP2026"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-mono tracking-wider text-white placeholder-white/30 uppercase focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full bg-[#1c1c21] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (PKR)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Discount Value *
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min={1}
                  max={discountType === "percentage" ? 100 : 1000000}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-white/50">
                  {discountType === "percentage" ? "%" : "PKR"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Min. Order (PKR)
              </label>
              <input
                type="number"
                min={0}
                placeholder="0"
                value={minPurchase}
                onChange={(e) => setMinPurchase(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                placeholder="Unlimited"
                value={usageLimit || ""}
                onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase text-white/70">
              Expiration Date (Optional)
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
              <span className="text-xs font-medium text-white">Active Status</span>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-black text-[#D4AF37] focus:ring-0"
              />
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-white/70 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialData ? "Save Changes" : "Create Coupon"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
