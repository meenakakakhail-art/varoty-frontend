import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useShop } from "@/lib/shop-store";
import { formatPrice } from "@/lib/products";
import { useState } from "react";
import {
  Truck,
  ShoppingBag,
  ChevronLeft,
  CheckCircle2,
  Banknote,
  Package,
  MapPin,
  Tag,
  Loader2,
  Sparkles,
  X,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  dispatchOrderWhatsAppNotification,
  STORE_OWNER_DISPLAY_PHONE,
  STORE_OWNER_WHATSAPP,
} from "@/lib/whatsapp-service";
import { CheckoutPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — VAROTY | Luxury Fragrances" },
      {
        name: "description",
        content: "Complete your VAROTY order. Cash on Delivery available across Pakistan with PKR 200 flat delivery.",
      },
      { property: "og:title", content: "Checkout — VAROTY" },
      { property: "og:description", content: "Complete your VAROTY fragrance order securely." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: CheckoutPageSkeleton,
  component: CheckoutPage,
});

const PROVINCES = [
  { value: "", label: "Select Province *" },
  { value: "Punjab", label: "Punjab" },
  { value: "Sindh", label: "Sindh" },
  { value: "Khyber Pakhtunkhwa", label: "Khyber Pakhtunkhwa (KPK)" },
  { value: "Balochistan", label: "Balochistan" },
  { value: "Islamabad Capital Territory", label: "Islamabad Capital Territory" },
  { value: "Azad Jammu & Kashmir", label: "Azad Jammu & Kashmir (AJK)" },
  { value: "Gilgit-Baltistan", label: "Gilgit-Baltistan" },
];

function generateOrderNumber(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `VAR-${randomNum}`;
}

type CheckoutForm = {
  fullName: string;
  phone: string;
  address: string;
  province: string;
  city: string;
  nearbySign: string;
  email: string;
  couponCode: string;
  notes: string;
};

function CheckoutPage() {
  const { lines, subtotal, count, clearCart } = useShop();
  const navigate = useNavigate();

  const COD_FEE = 200;

  const [form, setForm] = useState<CheckoutForm>({
    fullName: "",
    phone: "",
    address: "",
    province: "",
    city: "",
    nearbySign: "",
    email: "",
    couponCode: "",
    notes: "",
  });

  const [couponApplied, setCouponApplied] = useState<{
    code: string;
    discountAmount: number;
    description: string;
  } | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [whatsAppLinks, setWhatsAppLinks] = useState<{
    ownerUrl: string;
    customerUrl: string;
  } | null>(null);
  const [placedOrder, setPlacedOrder] = useState<{
    orderNumber: string;
    fullName: string;
    email: string;
    phone: string;
    total: number;
    subtotal: number;
    codFee: number;
    date: string;
    deliveryDate: string;
    itemsCount: number;
  } | null>(null);

  const discountValue = couponApplied ? couponApplied.discountAmount : 0;
  const total = Math.max(0, subtotal - discountValue) + COD_FEE;

  // Validation according to mandatory requirements:
  // mandatory: full name, contact number, full address, province, city, nearby sign
  // optional: email, discount coupon
  const validate = () => {
    const e: Record<string, string> = {};

    if (!form.fullName.trim()) {
      e["fullName"] = "Full name is required";
    }

    const cleanPhone = form.phone.replace(/[\s\-]/g, "");
    if (!form.phone.trim()) {
      e["phone"] = "Contact number is required";
    } else if (!/^(\+92|0)?3[0-9]{9}$/.test(cleanPhone)) {
      e["phone"] = "Enter a valid Pakistani mobile number (e.g. 0300 1234567)";
    }

    if (!form.address.trim()) {
      e["address"] = "Full address is required";
    }

    if (!form.province.trim()) {
      e["province"] = "Please select your province";
    }

    if (!form.city.trim()) {
      e["city"] = "City is required";
    }

    if (!form.nearbySign.trim()) {
      e["nearbySign"] = "Nearby sign / landmark is required for courier delivery";
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e["email"] = "Please enter a valid email address";
    }

    return e;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSubmissionError(null);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    setCouponLoading("Checking coupon...");
    setCouponError("");

    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();

      if (!error && data) {
        // Expiry check
        if (data.expiry_date && new Date(data.expiry_date) < new Date()) {
          setCouponError("This coupon has expired.");
          return;
        }

        // Min purchase check
        if (data.min_purchase_amount && subtotal < Number(data.min_purchase_amount)) {
          setCouponError(`Minimum order amount of PKR ${Number(data.min_purchase_amount).toLocaleString("en-PK")} required.`);
          return;
        }

        // Usage limit check
        if (data.usage_limit && (data.times_used ?? 0) >= Number(data.usage_limit)) {
          setCouponError("This coupon has reached its maximum redemption limit.");
          return;
        }

        let discount = 0;
        if (data.discount_type === "percentage") {
          discount = Math.round((subtotal * Number(data.discount_value)) / 100);
        } else {
          discount = Number(data.discount_value);
        }
        setCouponApplied({
          code: data.code,
          discountAmount: discount,
          description: `${data.discount_value}${data.discount_type === "percentage" ? "%" : " PKR"} discount applied!`,
        });
        setForm((prev) => ({ ...prev, couponCode: data.code }));
        setCouponInput("");
        setCouponLoading("");
        return;
      }

      if (code === "VAROTY10") {
        const discount = Math.round((subtotal * 10) / 100);
        setCouponApplied({
          code: "VAROTY10",
          discountAmount: discount,
          description: "10% Special Welcome Discount applied!",
        });
        setForm((prev) => ({ ...prev, couponCode: "VAROTY10" }));
        setCouponInput("");
      } else if (code === "VAROTY200") {
        setCouponApplied({
          code: "VAROTY200",
          discountAmount: 200,
          description: "PKR 200 Flat Discount applied!",
        });
        setForm((prev) => ({ ...prev, couponCode: "VAROTY200" }));
        setCouponInput("");
      } else {
        setCouponError("Invalid or expired coupon code");
      }
    } catch {
      if (code === "VAROTY10") {
        const discount = Math.round((subtotal * 10) / 100);
        setCouponApplied({
          code: "VAROTY10",
          discountAmount: discount,
          description: "10% Special Welcome Discount applied!",
        });
        setForm((prev) => ({ ...prev, couponCode: "VAROTY10" }));
        setCouponInput("");
      } else {
        setCouponError("Invalid or expired coupon code");
      }
    } finally {
      setCouponLoading("");
    }
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(null);
    setForm((prev) => ({ ...prev, couponCode: "" }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    const errorKeys = Object.keys(errs);
    if (errorKeys.length > 0) {
      setErrors(errs);
      const firstErrorKey = errorKeys[0];
      if (firstErrorKey) {
        const el = document.getElementById(firstErrorKey);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    if (lines.length === 0) {
      setSubmissionError("Your cart is empty. Please add products before checking out.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    const orderNumber = generateOrderNumber();
    const now = new Date();
    const orderDateFormatted = now.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(deliveryDateObj.getDate() + 4);
    const estimatedDeliveryFormatted = deliveryDateObj.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const orderPayload = {
      order_number: orderNumber,
      full_name: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      address: form.address.trim(),
      province: form.province.trim(),
      city: form.city.trim(),
      nearby_sign: form.nearbySign.trim(),
      coupon_code: form.couponCode.trim() || null,
      notes: form.notes.trim() || null,
      items: lines.map((l) => ({
        slug: l.product.slug,
        name: l.product.name,
        size: l.line.size,
        qty: l.line.qty,
        price: l.price,
        total: l.price * l.line.qty,
        image: l.product.image,
      })),
      subtotal: subtotal - discountValue,
      cod_fee: COD_FEE,
      total: total,
      status: "pending",
    };

    try {
      // 1. Store in Supabase
      const { error: supabaseError } = await supabase.from("orders").insert([orderPayload]);

      if (supabaseError) {
        console.error("Supabase insert error:", supabaseError);
        if (supabaseError.message?.includes("schema cache") || supabaseError.code === "PGRST205") {
          console.warn(
            "Note: The Supabase 'orders' table has not been created yet. Please execute supabase/schema.sql in your Supabase dashboard."
          );
        }
        throw new Error(supabaseError.message || "Unable to save your order. Please try again.");
      }

      // Increment coupon usage count if coupon applied
      if (couponApplied?.code) {
        try {
          const { data: couponRow } = await supabase
            .from("coupons")
            .select("id, times_used")
            .eq("code", couponApplied.code)
            .maybeSingle();

          if (couponRow) {
            await supabase
              .from("coupons")
              .update({ times_used: (couponRow.times_used || 0) + 1 })
              .eq("id", couponRow.id);
          }
        } catch (couponErr) {
          console.warn("Could not increment coupon usage:", couponErr);
        }
      }

      // 2. Dispatch Automated WhatsApp Notification to Store Owner (+923160232011) & Customer
      const whatsAppData = {
        orderNumber,
        orderDate: orderDateFormatted,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province || undefined,
        nearbySign: form.nearbySign.trim() || null,
        notes: form.notes.trim() || null,
        items: lines.map((l) => ({
          name: l.product.name,
          size: l.line.size,
          qty: l.line.qty,
          price: l.price,
          total: l.price * l.line.qty,
        })),
        subtotal: subtotal - discountValue,
        discount: discountValue,
        couponCode: couponApplied?.code || null,
        codFee: COD_FEE,
        total,
        paymentMethod: "Cash on Delivery (COD)",
      };

      try {
        const waRes = await dispatchOrderWhatsAppNotification(whatsAppData);
        setWhatsAppLinks({
          ownerUrl: waRes.ownerUrl,
          customerUrl: waRes.customerUrl,
        });

        // Automatically trigger WhatsApp notification to the store owner (+923160232011)
        if (typeof window !== "undefined") {
          window.open(waRes.ownerUrl, "_blank", "noopener,noreferrer");
        }
      } catch (waErr) {
        console.error("WhatsApp notification dispatch notice:", waErr);
      }

      // 3. Set placed order data for popup modal
      setPlacedOrder({
        orderNumber,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        total,
        subtotal: subtotal - discountValue,
        codFee: COD_FEE,
        date: orderDateFormatted,
        deliveryDate: estimatedDeliveryFormatted,
        itemsCount: count,
      });

      // 4. Open popup modal
      setShowSuccessModal(true);

      // 5. Clear cart
      clearCart();
    } catch (err: any) {
      console.error("Checkout submission failed:", err);
      setSubmissionError(err?.message || "Something went wrong while placing your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Empty cart fallback
  if (lines.length === 0 && !showSuccessModal && !placedOrder) {
    return (
      <div className="min-h-screen bg-black grain flex items-center justify-center px-5 pt-24 pb-16">
        <div className="max-w-md text-center">
          <div className="h-20 w-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-10 w-10 text-champagne/40" strokeWidth={1} />
          </div>
          <h1 className="display text-3xl sm:text-4xl text-white">Your Cart is Empty</h1>
          <p className="mt-3 text-sm text-white/50 leading-relaxed">
            Select your signature fragrances to experience luxury in every note before checking out.
          </p>
          <Link
            to="/shop"
            className="mt-8 inline-flex rounded-full bg-champagne px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-black hover:bg-champagne/90 transition-all shadow-lg shadow-champagne/10"
          >
            Explore Fragrances
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black grain pt-20 sm:pt-24 pb-16 sm:pb-20 text-white">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-5 md:px-10">
        {/* Back link */}
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs text-white/40 hover:text-champagne transition-colors uppercase tracking-widest mb-8 sm:mb-10"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to Cart
        </Link>

        <div className="grid gap-8 sm:gap-12 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_440px]">
          {/* LEFT: Checkout Form */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-champagne animate-pulse" />
              <p className="label text-champagne">Cash on Delivery Checkout</p>
            </div>
            <h1 className="display mt-3 text-3xl sm:text-5xl text-white">Complete Your Order</h1>
            <p className="mt-2 text-xs sm:text-sm text-white/50">
              Please enter your details below to place your order. All mandatory fields are marked with *.
            </p>

            <div className="mt-6 flex items-start sm:items-center gap-3 rounded-2xl border border-gold/25 bg-gold/5 p-3.5 sm:px-4 sm:py-3 text-xs text-gold/90">
              <Banknote className="h-4 w-4 shrink-0 text-gold mt-0.5 sm:mt-0" />
              <span>
                <strong>Cash on Delivery:</strong> Flat PKR 200 delivery charges added to every order across Pakistan. Pay cash at your doorstep.
              </span>
            </div>

            {submissionError && (
              <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-start gap-3 text-sm text-red-300">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-200">Unable to place order</p>
                  <p className="text-xs text-red-300/80 mt-1">{submissionError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitOrder} className="mt-8 sm:mt-10 space-y-6 sm:space-y-9" noValidate>
              {/* Mandatory Contact Details */}
              <fieldset className="space-y-4 sm:space-y-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-sm">
                <legend className="label text-[10px] sm:text-[11px] text-champagne uppercase tracking-widest px-2 font-semibold">
                  1. Contact Information
                </legend>

                <div className="grid sm:grid-cols-2 gap-5">
                  <InputField
                    label="Full Name *"
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    error={errors["fullName"]}
                    placeholder="e.g. Muhammad Ali"
                    required
                  />

                  <InputField
                    label="Contact Number *"
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    error={errors["phone"]}
                    placeholder="0300 1234567"
                    required
                  />
                </div>

                <div className="pt-1">
                  <InputField
                    label="Email Address (Optional)"
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    error={errors["email"]}
                    placeholder="e.g. yourname@gmail.com (for order tracking & confirmation)"
                  />
                  <p className="mt-1.5 text-[11px] text-white/40">
                    If provided, we'll immediately send your order confirmation receipt to this email.
                  </p>
                </div>
              </fieldset>

              {/* Mandatory Delivery Address & Nearby Sign */}
              <fieldset className="space-y-4 sm:space-y-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-sm">
                <legend className="label text-[10px] sm:text-[11px] text-champagne uppercase tracking-widest px-2 font-semibold">
                  2. Shipping & Delivery Address
                </legend>

                <InputField
                  label="Full Address (House / Flat / Street / Area) *"
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  error={errors["address"]}
                  placeholder="e.g. House # 12, Street 4, Sector F-7/2"
                  required
                />

                <div className="grid sm:grid-cols-2 gap-5">
                  <SelectField
                    label="Province *"
                    id="province"
                    name="province"
                    value={form.province}
                    onChange={handleChange}
                    error={errors["province"]}
                    options={PROVINCES}
                    required
                  />

                  <InputField
                    label="City *"
                    id="city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    error={errors["city"]}
                    placeholder="e.g. Lahore, Karachi, Islamabad"
                    required
                  />
                </div>

                <InputField
                  label="Nearby Sign / Landmark *"
                  id="nearbySign"
                  name="nearbySign"
                  value={form.nearbySign}
                  onChange={handleChange}
                  error={errors["nearbySign"]}
                  placeholder="e.g. Near PSO Pump, Opposite Meezan Bank, Near Jamia Masjid"
                  required
                />

                <div>
                  <label htmlFor="notes" className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
                    Special Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="e.g. Call before delivery, deliver in afternoon, etc."
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 focus:border-champagne/60 focus:outline-none focus:ring-1 focus:ring-champagne/30 transition-colors resize-none"
                  />
                </div>
              </fieldset>

              {/* Bottom Order Confirmed Button */}
              <div className="pt-2 space-y-4">
                <button
                  type="submit"
                  id="order-confirmed-btn"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-champagne py-4 sm:py-5 text-sm sm:text-base font-bold uppercase tracking-widest text-black transition-all hover:bg-champagne/90 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl shadow-champagne/15 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Placing Your Order...</span>
                    </>
                  ) : (
                    <>
                      <Package className="h-5 w-5" />
                      <span>Order Confirmed</span>
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-white/40 leading-relaxed">
                  By clicking Order Confirmed, you agree to the{" "}
                  <Link to="/" className="text-champagne/80 hover:text-champagne underline underline-offset-2">
                    Varoty Customer Policy
                  </Link>
                  . We will contact you via WhatsApp / Call for verification.
                </p>
              </div>
            </form>
          </div>

          {/* RIGHT: Order Summary & Coupon */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-xl space-y-6 lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="display text-xl text-white">Order Summary</h2>
                <span className="text-xs text-champagne bg-champagne/10 border border-champagne/20 rounded-full px-2.5 py-1">
                  {count} {count === 1 ? "Item" : "Items"}
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                {lines.map(({ line, product, price }) => (
                  <div
                    key={`${line.slug}-${line.size}`}
                    className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-3"
                  >
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-black/40 border border-white/10 p-1 flex items-center justify-center overflow-hidden">
                      <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="display text-sm text-white font-medium truncate">{product.name}</p>
                      <p className="text-xs text-white/40 mt-0.5">
                        {line.size}ml &bull; Qty: <span className="text-white/80">{line.qty}</span>
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-champagne shrink-0">
                      {formatPrice(price * line.qty)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Optional Coupon Code */}
              <div className="border-t border-white/10 pt-4">
                <label className="block text-[11px] uppercase tracking-wider text-white/50 mb-2 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-champagne" />
                  Discount Coupon (Optional)
                </label>

                {couponApplied ? (
                  <div className="flex items-center justify-between rounded-xl border border-champagne/40 bg-champagne/10 px-4 py-3 text-xs text-champagne">
                    <div>
                      <span className="font-bold tracking-wider">{couponApplied.code}</span>
                      <p className="text-[11px] text-white/60">{couponApplied.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-white/40 hover:text-white transition-colors p-1"
                      title="Remove coupon"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. VAROTY10"
                      className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white uppercase placeholder:normal-case placeholder-white/20 focus:border-champagne/50 focus:outline-none focus:ring-1 focus:ring-champagne/30"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={!couponInput.trim()}
                      className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:border-champagne hover:text-champagne transition-all disabled:opacity-40 cursor-pointer"
                    >
                      {couponLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
                    </button>
                  </div>
                )}
                {couponError && <p className="mt-1.5 text-[11px] text-red-400">{couponError}</p>}
              </div>

              {/* Calculations breakdown */}
              <div className="border-t border-white/10 pt-4 space-y-3 text-sm text-white/60">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white">{formatPrice(subtotal)}</span>
                </div>

                {couponApplied && (
                  <div className="flex justify-between text-champagne">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(couponApplied.discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span>COD Charges</span>
                    <span className="rounded bg-gold/15 px-1.5 py-0.5 text-[10px] text-gold font-medium">Standard</span>
                  </div>
                  <span className="text-white font-medium">PKR 200</span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="border-t border-white/10 pt-4 flex justify-between items-baseline">
                <div>
                  <span className="display text-base text-white block">Total Amount</span>
                  <span className="text-[11px] text-white/40">Includes PKR 200 COD</span>
                </div>
                <span className="display text-2xl sm:text-3xl text-champagne font-bold">{formatPrice(total)}</span>
              </div>

              {/* Guarantees */}
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 space-y-2.5 text-xs text-white/50">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-champagne shrink-0" />
                  <span>
                    Major cities: <span className="text-white/80">2–5 business days</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-champagne/60 shrink-0" />
                  <span>
                    Remote areas: <span className="text-white/80">4–8 business days</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-champagne shrink-0" />
                  <span>Pay cash upon delivery — COD PKR 200</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* POP-UP MESSAGE MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-gold/30 bg-[#0c0c0c] p-5 sm:p-9 shadow-2xl shadow-black text-center text-white overflow-hidden my-auto max-h-[92vh] overflow-y-auto">
            <div className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full bg-champagne/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-gold/15 blur-3xl" />

            <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-champagne/20 to-gold/5 border border-champagne/40">
              <CheckCircle2 className="h-10 w-10 text-champagne" strokeWidth={1.8} />
              <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-gold animate-bounce" />
            </div>

            {/* Exactly Requested Message */}
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
              Congratulations! Your order has been successfully placed.
            </h2>

            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>WhatsApp message auto-dispatched to Store Owner ({STORE_OWNER_DISPLAY_PHONE})</span>
            </div>

            <p className="mt-2 text-sm text-white/70 leading-relaxed max-w-md mx-auto">
              Your order is confirmed and complete details have been sent to our store manager on WhatsApp at <strong className="text-champagne font-mono">{STORE_OWNER_DISPLAY_PHONE}</strong>.
            </p>

            {placedOrder && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Order Number</span>
                  <span className="font-mono font-bold text-champagne">#{placedOrder.orderNumber}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Customer</span>
                  <span className="text-white">{placedOrder.fullName}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Estimated Delivery</span>
                  <span className="text-white">{placedOrder.deliveryDate}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Payment Method</span>
                  <span className="text-gold font-medium">Cash on Delivery (COD)</span>
                </div>
                <div className="border-t border-white/10 pt-2.5 flex justify-between items-baseline">
                  <span className="font-semibold text-white">Total Amount</span>
                  <span className="display text-base sm:text-lg font-bold text-champagne">
                    {formatPrice(placedOrder.total)}
                  </span>
                </div>
              </div>
            )}

            {/* WhatsApp Direct Action Buttons */}
            {whatsAppLinks && (
              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={whatsAppLinks.ownerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-emerald-950/40 hover:from-emerald-500 hover:to-emerald-400 transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.99.54 1.777.818 2.795.818 3.179 0 5.765-2.586 5.765-5.766.001-3.18-2.584-5.765-5.764-5.765zm3.383 8.163c-.144.404-.737.74-1.026.786-.282.046-.649.066-1.054-.065-.257-.083-.585-.195-1.012-.38-1.782-.773-2.935-2.576-3.024-2.695-.089-.119-.724-.962-.724-1.835 0-.873.458-1.303.621-1.479.163-.176.356-.22.474-.22.119 0 .237.001.341.006.109.005.253-.041.396.301.148.356.505 1.233.549 1.322.044.089.074.193.015.311-.059.119-.089.193-.178.297-.089.104-.187.232-.267.311-.089.089-.182.186-.078.364.104.178.461.761.99 1.233.681.609 1.256.797 1.434.886.178.089.282.074.386-.045.104-.119.445-.519.564-.697.119-.178.237-.148.396-.089.158.059 1.008.475 1.181.564.173.089.287.133.331.208.044.074.044.43-.1 0.834zM12 2C6.477 2 2 6.477 2 12c0 1.891.526 3.66 1.438 5.176L2 22l4.982-1.396C8.423 21.493 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.25c-1.63 0-3.149-.475-4.43-1.29l-.317-.203-2.955.828.835-2.884-.216-.339C4.062 14.975 3.562 13.538 3.562 12c0-4.652 3.785-8.438 8.438-8.438 4.652 0 8.438 3.785 8.438 8.438 0 4.652-3.786 8.438-8.438 8.438z" />
                  </svg>
                  <span>Open Order on WhatsApp ({STORE_OWNER_DISPLAY_PHONE})</span>
                </a>
                {placedOrder?.phone && (
                  <a
                    href={whatsAppLinks.customerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-6 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer"
                  >
                    <span>Send Customer Confirmation via WhatsApp</span>
                  </a>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/"
                onClick={() => setShowSuccessModal(false)}
                className="rounded-full bg-champagne px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-black hover:bg-champagne/90 transition-all"
              >
                Back to Home
              </Link>
              <Link
                to="/shop"
                onClick={() => setShowSuccessModal(false)}
                className="rounded-full border border-white/20 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:border-champagne hover:text-champagne transition-all"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InputField({
  label,
  id,
  name,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  id: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string | undefined;
  placeholder?: string | undefined;
  type?: string | undefined;
  required?: boolean | undefined;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full rounded-xl border px-4 py-3 text-sm text-white placeholder-white/20 bg-white/5 focus:outline-none focus:ring-1 transition-colors ${
          error
            ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/20 bg-red-500/5"
            : "border-white/10 focus:border-champagne/60 focus:ring-champagne/30"
        }`}
      />
      {error && <p className="mt-1.5 text-[11px] text-red-400 font-medium">{error}</p>}
    </div>
  );
}

function SelectField({
  label,
  id,
  name,
  value,
  onChange,
  error,
  options,
  required = false,
}: {
  label: string;
  id: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  error?: string | undefined;
  options: { value: string; label: string }[];
  required?: boolean | undefined;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] uppercase tracking-wider text-white/60 mb-2">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-[#0e0e0e] focus:outline-none focus:ring-1 transition-colors appearance-none cursor-pointer ${
            error
              ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/20 bg-red-500/5"
              : "border-white/10 focus:border-champagne/60 focus:ring-champagne/30"
          }`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.value === ""} className="bg-[#111] text-white">
              {o.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/40">
          <ChevronLeft className="h-4 w-4 -rotate-90" />
        </div>
      </div>
      {error && <p className="mt-1.5 text-[11px] text-red-400 font-medium">{error}</p>}
    </div>
  );
}
