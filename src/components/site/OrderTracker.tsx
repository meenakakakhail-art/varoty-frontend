import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Package,
  Clock,
  FlaskConical,
  Truck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  MapPin,
  Calendar,
  CreditCard,
  Phone,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { fetchOrderForTracking, normalizeOrderStatus, type TrackedOrder, type OrderStatus } from "@/lib/order-tracking";
import { formatPrice } from "@/lib/products";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { toast } from "sonner";

const TIMELINE_STEPS: {
  status: OrderStatus;
  label: string;
  desc: string;
  icon: typeof Clock;
}[] = [
  {
    status: "Pending",
    label: "Order Placed",
    desc: "Order confirmed & received by concierge",
    icon: Clock,
  },
  {
    status: "Processing",
    label: "Atelier Formulation",
    desc: "Compounding, maturation & flacon packaging",
    icon: FlaskConical,
  },
  {
    status: "Shipped",
    label: "Dispatched & In Transit",
    desc: "Handed over to courier for route delivery",
    icon: Truck,
  },
  {
    status: "Delivered",
    label: "Delivered",
    desc: "Successfully delivered to recipient",
    icon: CheckCircle2,
  },
];

const STATUS_ORDER_MAP: Record<OrderStatus, number> = {
  Pending: 0,
  Processing: 1,
  Shipped: 2,
  Delivered: 3,
  Cancelled: -1,
};

export function OrderTracker() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setErrorMsg("Please enter your VAROTY order number (e.g. VAR-12345)");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      const { order, error } = await fetchOrderForTracking(orderNumber, contact);
      if (error) {
        setErrorMsg(error);
        setTrackedOrder(null);
      } else {
        setTrackedOrder(order);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to look up order at this time.");
      setTrackedOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async (silent?: boolean | React.MouseEvent) => {
    const isSilent = typeof silent === "boolean" ? silent : false;
    if (!trackedOrder) return;
    if (!isSilent) setLoading(true);
    try {
      const { order } = await fetchOrderForTracking(trackedOrder.orderNumber, contact);
      if (order) {
        if (order.status !== trackedOrder.status) {
          toast.success(`Live Update: Order status is now ${order.status}`);
        }
        setTrackedOrder(order);
      }
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  // Real-time synchronization: listen for live status updates from Supabase
  useEffect(() => {
    if (!trackedOrder?.id) return;

    // 1. Supabase Postgres Realtime Channel
    let channel: ReturnType<typeof supabase.channel> | null = null;
    if (isSupabaseConfigured()) {
      try {
        channel = supabase
          .channel(`order-live-${trackedOrder.id}`)
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "orders",
              filter: `id=eq.${trackedOrder.id}`,
            },
            (payload) => {
              const newStatus = payload.new ? (payload.new as any).status : null;
              if (newStatus) {
                const normalized = normalizeOrderStatus(newStatus);
                setTrackedOrder((prev) => {
                  if (!prev) return null;
                  if (prev.status !== normalized) {
                    toast.success(`Live Update: Order status changed to ${normalized}`);
                  }
                  return { ...prev, status: normalized, rawStatus: newStatus };
                });
              }
            }
          )
          .subscribe();
      } catch (err) {
        console.warn("Could not subscribe to Supabase order channel:", err);
      }
    }

    // 2. High-frequency background polling fallback (every 8s) to ensure instant updates
    const interval = setInterval(() => {
      handleRefresh(true);
    }, 8000);

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
      clearInterval(interval);
    };
  }, [trackedOrder?.id, trackedOrder?.status, trackedOrder?.orderNumber, contact]);

  const currentStepIndex = trackedOrder
    ? STATUS_ORDER_MAP[trackedOrder.status] ?? 0
    : 0;

  return (
    <div className="w-full space-y-10">
      {/* Tracking Search Card */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03] p-6 sm:p-8 md:p-10 backdrop-blur-xl shadow-2xl">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-champagne/10 blur-[90px]"
        />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-champagne/30 bg-champagne/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">
            <Sparkles className="h-3 w-3" />
            Live Dispatch Radar
          </span>
          <h2 className="display mt-3 text-2xl sm:text-3xl md:text-4xl text-white">
            Track Your Fragrance Flacon
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-white/60 leading-relaxed">
            Enter your order number to check real-time formulation and courier transit status.
          </p>
        </div>

        <form onSubmit={handleTrack} className="relative z-10 mt-8 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label className="label block text-[11px] text-white/50 mb-1.5 font-mono uppercase tracking-wider">
              Order Number *
            </label>
            <div className="relative">
              <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <input
                type="text"
                required
                placeholder="e.g. VAR-83921"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/60 pl-10 pr-4 py-3.5 text-sm text-white placeholder-white/30 uppercase font-mono tracking-wider focus:border-champagne focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="sm:col-span-6">
            <label className="label block text-[11px] text-white/50 mb-1.5 font-mono uppercase tracking-wider">
              Phone / Email (Optional)
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <input
                type="text"
                placeholder="0300 1234567 or email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/60 pl-10 pr-4 py-3.5 text-sm text-white placeholder-white/30 focus:border-champagne focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="sm:col-span-12 mt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#C5A030] to-[#926F34] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black transition-all hover:opacity-95 shadow-[0_0_20px_rgba(212,175,55,0.25)] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Locating Order...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Track Status</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error message */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Lookup Notice</p>
              <p className="mt-0.5 text-white/70 leading-relaxed">{errorMsg}</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* TRACKING RESULTS DISPLAY */}
      <AnimatePresence mode="wait">
        {trackedOrder && (
          <motion.div
            key={trackedOrder.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Status Header Banner */}
            <div className="rounded-2xl border border-champagne/30 bg-[#0c0c0e] p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xl sm:text-2xl font-bold text-white tracking-wider">
                      {trackedOrder.orderNumber}
                    </span>
                    <button
                      onClick={() => handleRefresh(false)}
                      disabled={loading}
                      title="Refresh live status"
                      className="p-1.5 rounded-lg border border-white/10 hover:border-champagne/40 text-white/50 hover:text-champagne transition-colors"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-white/50">
                    Placed on{" "}
                    {new Date(trackedOrder.createdAt).toLocaleDateString("en-PK", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase tracking-widest text-white/50">
                    Current Status:
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider border ${
                      trackedOrder.status === "Delivered"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                        : trackedOrder.status === "Shipped"
                        ? "border-blue-500/40 bg-blue-500/10 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                        : trackedOrder.status === "Processing"
                        ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                        : trackedOrder.status === "Cancelled"
                        ? "border-rose-500/40 bg-rose-500/10 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.2)]"
                        : "border-amber-500/40 bg-amber-500/10 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                    {trackedOrder.status}
                  </span>
                </div>
              </div>

              {/* CANCELLED SPECIAL BANNER */}
              {trackedOrder.status === "Cancelled" ? (
                <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <XCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="display text-lg text-white font-semibold">
                      Order Cancelled
                    </h3>
                    <p className="mt-1 text-xs text-white/60 leading-relaxed">
                      This order has been marked as cancelled. If you believe this is in error or wish to reinstate your allocation, please reach out to the VAROTY Concierge at{" "}
                      <a href="mailto:usman@varoty.com" className="text-champagne underline underline-offset-2">
                        usman@varoty.com
                      </a>{" "}
                      or call +92 316 0232011.
                    </p>
                  </div>
                </div>
              ) : (
                /* 4-STEP PROGRESSIVE TIMELINE */
                <div className="mt-10">
                  <div className="relative">
                    {/* Progress Bar Line */}
                    <div className="hidden md:block absolute top-6 left-12 right-12 h-0.5 bg-white/10 -z-0">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 via-champagne to-emerald-400 transition-all duration-700"
                        style={{
                          width: `${(currentStepIndex / (TIMELINE_STEPS.length - 1)) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Step Nodes */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const StepIcon = step.icon;
                        const isCompleted = idx < currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        const isFuture = idx > currentStepIndex;

                        return (
                          <div
                            key={step.status}
                            className={`flex md:flex-col items-start md:items-center gap-4 md:text-center transition-all ${
                              isCurrent
                                ? "opacity-100"
                                : isCompleted
                                ? "opacity-90"
                                : "opacity-40"
                            }`}
                          >
                            {/* Circle Node */}
                            <div
                              className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                                isCompleted
                                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                                  : isCurrent
                                  ? "border-champagne bg-champagne text-black shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                                  : "border-white/20 bg-black/60 text-white/40"
                              }`}
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="h-5 w-5" />
                              ) : (
                                <StepIcon className="h-5 w-5" />
                              )}
                            </div>

                            {/* Label and description */}
                            <div>
                              <p
                                className={`text-xs uppercase tracking-wider font-semibold ${
                                  isCurrent
                                  ? "text-champagne"
                                  : isCompleted
                                  ? "text-white"
                                  : "text-white/50"
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="mt-1 text-[11px] text-white/50 leading-normal max-w-[200px] md:mx-auto">
                                {step.desc}
                              </p>
                              {isCurrent && (
                                <span className="mt-2 inline-block rounded-full bg-champagne/15 border border-champagne/30 px-2 py-0.5 text-[10px] font-mono text-champagne">
                                  Current Stage
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ORDER DETAILS & SUMMARY CARDS */}
            <div className="grid gap-6 md:grid-cols-12">
              {/* Items Card */}
              <div className="md:col-span-7 rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl space-y-4">
                <h3 className="display text-lg text-white font-semibold border-b border-white/10 pb-3">
                  Package Contents ({trackedOrder.items.length}{" "}
                  {trackedOrder.items.length === 1 ? "Flacon" : "Flacons"})
                </h3>

                <div className="divide-y divide-white/5">
                  {trackedOrder.items.map((item, i) => (
                    <div key={i} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-10 object-cover rounded-lg border border-white/10 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-white/50">
                            {item.size ? `${item.size}ml · ` : ""}Qty: {item.qty}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-mono text-gold shrink-0">
                        {formatPrice(item.total)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatPrice(trackedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Courier Delivery (COD)</span>
                    <span className="font-mono">{formatPrice(trackedOrder.codFee)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-white">
                    <span>Grand Total</span>
                    <span className="font-mono text-champagne">
                      {formatPrice(trackedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Destination Card */}
              <div className="md:col-span-5 rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="display text-lg text-white font-semibold border-b border-white/10 pb-3">
                    Delivery Destination
                  </h3>

                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <p className="text-white/40 uppercase tracking-wider font-mono text-[10px]">
                        Recipient
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {trackedOrder.fullName}
                      </p>
                    </div>

                    <div>
                      <p className="text-white/40 uppercase tracking-wider font-mono text-[10px]">
                        Destination
                      </p>
                      <p className="text-white/80 mt-0.5 flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-champagne shrink-0 mt-0.5" />
                        <span>
                          {trackedOrder.address ? `${trackedOrder.address}, ` : ""}
                          {trackedOrder.city}, {trackedOrder.province}
                        </span>
                      </p>
                    </div>

                    <div>
                      <p className="text-white/40 uppercase tracking-wider font-mono text-[10px]">
                        Estimated Delivery Window
                      </p>
                      <p className="text-white/80 mt-0.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-champagne" />
                        <span>{trackedOrder.estimatedDelivery || "3–5 Business Days"}</span>
                      </p>
                    </div>

                    <div>
                      <p className="text-white/40 uppercase tracking-wider font-mono text-[10px]">
                        Payment Method
                      </p>
                      <p className="text-white/80 mt-0.5 flex items-center gap-1.5">
                        <CreditCard className="h-3.5 w-3.5 text-champagne" />
                        <span>Cash on Delivery across Pakistan</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] text-white/50">
                  Need assistance with this shipment? Contact Concierge at{" "}
                  <a href="tel:+923160232011" className="text-champagne underline">
                    +92 316 0232011
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
