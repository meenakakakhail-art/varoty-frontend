import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CheckCircle2, Package, ArrowRight, Home } from "lucide-react";
import { z } from "zod";
import { STORE_OWNER_DISPLAY_PHONE, STORE_OWNER_WHATSAPP, generateWhatsAppUrl } from "@/lib/whatsapp-service";

import { OrderConfirmationSkeleton } from "@/components/shared/Skeleton";

const searchSchema = z.object({
  order: z.string().optional(),
  name: z.string().optional(),
});

export const Route = createFileRoute("/order-confirmation")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Order Confirmed — VAROTY" },
      { name: "description", content: "Your VAROTY order has been placed. Thank you for your purchase." },
      { name: "robots", content: "noindex" },
    ],
  }),
  pendingComponent: OrderConfirmationSkeleton,
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { order: orderNumber, name } = useSearch({ from: "/order-confirmation" });

  return (
    <div className="min-h-screen bg-black text-white grain flex flex-col items-center justify-center px-6 py-24">
      {/* Ambient radial glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(45% 40% at 50% 40%, #926F3420 0%, transparent 70%), #000",
        }}
      />

      <div className="relative z-10 mx-auto max-w-xl w-full text-center">
        {/* Animated checkmark */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] shadow-[0_0_40px_rgba(212,175,55,0.15)]"
        >
          <CheckCircle2 className="h-9 w-9" strokeWidth={1.2} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="label text-champagne">Order Placed</p>
          <h1 className="display mt-4 text-4xl sm:text-5xl text-white">
            Thank You{name ? `, ${name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/50 max-w-sm mx-auto">
            Your order has been received and is being prepared by our atelier.
            You will be contacted at the number you provided once dispatched.
          </p>
        </motion.div>

        {/* Order number card */}
        {orderNumber && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.9 }}
            className="mt-10 rounded-2xl border border-[#D4AF37]/20 bg-white/[0.03] p-6"
          >
            <div className="flex items-center justify-center gap-3 text-white/60">
              <Package className="h-4 w-4 text-[#D4AF37]/60" strokeWidth={1.2} />
              <span className="label">Order Reference</span>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold tracking-widest text-[#D4AF37]">
              #{orderNumber}
            </p>
            <p className="mt-2 text-xs text-white/35">
              Save this number to track your delivery.
            </p>
            <div className="mt-4">
              <a
                href={generateWhatsAppUrl(
                  STORE_OWNER_WHATSAPP,
                  `Hello VAROTY Atelier, I recently placed order #${orderNumber || "VR-NEW"}. Please confirm receipt and delivery timing.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                <span>💬 Chat on WhatsApp ({STORE_OWNER_DISPLAY_PHONE})</span>
              </a>
            </div>
          </motion.div>
        )}

        {/* What Happens Next */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.9 }}
          className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-left space-y-4"
        >
          <p className="label text-white/40">What happens next</p>
          {[
            { step: "01", text: "Our team verifies your order and confirms stock." },
            { step: "02", text: "Your fragrance is quality-checked and packed." },
            { step: "03", text: "Dispatch via courier — typically 2–4 working days." },
            { step: "04", text: "You receive a call or SMS from the courier." },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-4">
              <span className="label text-[#D4AF37]/50 shrink-0 mt-0.5">{step}</span>
              <p className="text-sm text-white/55 leading-relaxed">{text}</p>
            </div>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/contact"
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-medium tracking-widest uppercase border border-white/20 text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            Track Order
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-medium tracking-widest uppercase bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black hover:opacity-90 transition-opacity"
          >
            <Home className="h-3.5 w-3.5" />
            Return Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
