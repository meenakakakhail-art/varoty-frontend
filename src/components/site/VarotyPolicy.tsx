import { motion } from "motion/react";
import { Reveal, RevealLines } from "./Reveal";
import {
  Truck,
  RotateCcw,
  Clock,
  ShieldAlert,
  Banknote,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Award,
} from "lucide-react";

export function VarotyPolicy() {
  return (
    <section id="policy" className="relative bg-white py-16 sm:py-24 md:py-36 overflow-hidden">
      {/* Decorative ambient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(700px circle at 50% 25%, rgba(146, 111, 52, 0.07), transparent 75%)",
        }}
      />

      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-hairline pb-6 sm:pb-10 gap-6">
          <div>
            <p className="label text-champagne">Our Commitments & Terms</p>
            <h2 className="display mt-3 text-2xl sm:text-4xl lg:text-[4vw] leading-tight">
              <RevealLines lines={["VAROTY POLICY"]} />
            </h2>
          </div>
          <Reveal index={1}>
            <p className="max-w-xl text-sm md:text-base text-muted-foreground leading-relaxed">
              At Varoty, customer satisfaction is our priority. We strive to provide high-quality
              fragrances that meet your expectations with transparent shipping, delivery, and return
              standards.
            </p>
          </Reveal>
        </div>

        {/* Quick Highlights Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-hairline bg-mist/40 p-5 flex items-center gap-4">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-gold/10 text-gold flex items-center justify-center">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Coverage</p>
              <p className="text-sm font-medium text-black">Across Pakistan</p>
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-mist/40 p-5 flex items-center gap-4">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-gold/10 text-gold flex items-center justify-center">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">COD Charges</p>
              <p className="text-sm font-medium text-black">Fixed 200 PKR / Order</p>
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-mist/40 p-5 flex items-center gap-4">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-gold/10 text-gold flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Claim Window</p>
              <p className="text-sm font-medium text-black">Within 48 Hours</p>
            </div>
          </div>
        </div>

        {/* Detailed Policy Sections */}
        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {/* 1. SHIPPING & DELIVERY POLICY */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-hairline bg-mist/30 p-7 md:p-10 transition-all duration-500 hover:border-gold/30 hover:bg-white hover:shadow-xl hover:shadow-gold/5"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold">
                  <Truck className="h-6 w-6 stroke-[1.5]" />
                </div>
                <div>
                  <span className="label text-[10px] tracking-widest text-gold uppercase">Dispatch & Courier</span>
                  <h3 className="display text-2xl tracking-wide">Shipping & Delivery</h3>
                </div>
              </div>

              <div className="mt-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
                {/* Shipping Coverage */}
                <div className="border-b border-hairline/80 pb-5">
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    Shipping Coverage & COD Rates
                  </h4>
                  <p className="mt-2">
                    We currently deliver across Pakistan through trusted courier partners. The Cash on Delivery (COD) charges are fixed for every order at 200 PKR.
                  </p>
                </div>

                {/* Processing Time */}
                <div className="border-b border-hairline/80 pb-5">
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    Processing Time
                  </h4>
                  <p className="mt-2">
                    Orders are typically processed within 1–2 business days after confirmation.
                  </p>
                </div>

                {/* Delivery Time */}
                <div className="border-b border-hairline/80 pb-5">
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    Estimated Delivery Time
                  </h4>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-hairline bg-white p-4">
                      <span className="label text-[10px] text-champagne uppercase">Major Cities</span>
                      <p className="text-base font-medium text-black mt-1">2–5 business days</p>
                    </div>
                    <div className="rounded-xl border border-hairline bg-white p-4">
                      <span className="label text-[10px] text-champagne uppercase">Remote Areas</span>
                      <p className="text-base font-medium text-black mt-1">4–8 business days</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground/90 italic">
                    * Delivery times may vary due to weather conditions, public holidays, or courier delays.
                  </p>
                </div>

                {/* Failed Deliveries */}
                <div>
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Failed Deliveries
                  </h4>
                  <p className="mt-2">
                    If a customer is unavailable or refuses delivery after order confirmation, Varoty reserves the right to restrict future Cash on Delivery orders.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 2. RETURNS, REPLACEMENTS & REFUNDS POLICY */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-hairline bg-mist/30 p-5 sm:p-7 md:p-10 transition-all duration-500 hover:border-gold/30 hover:bg-white hover:shadow-xl hover:shadow-gold/5"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold">
                  <RotateCcw className="h-6 w-6 stroke-[1.5]" />
                </div>
                <div>
                  <span className="label text-[10px] tracking-widest text-gold uppercase">Hygiene & Quality</span>
                  <h3 className="display text-2xl tracking-wide">Returns & Replacements</h3>
                </div>
              </div>

              <div className="mt-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
                {/* Returns Overview */}
                <div className="border-b border-hairline/80 pb-5">
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    Return Eligibility
                  </h4>
                  <p className="mt-2">
                    Due to the nature of fragrance products and hygiene considerations, we do not accept returns on opened or used products.
                  </p>
                  <p className="mt-2.5 text-xs font-semibold text-black uppercase tracking-wider">
                    You may request a return or replacement if:
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                      <span>You received the wrong product.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                      <span>Your order arrived damaged or leaking.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                      <span>The product was defective upon arrival.</span>
                    </li>
                  </ul>
                </div>

                {/* Return Request Period & Submission */}
                <div className="border-b border-hairline/80 pb-5">
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gold" />
                    Return Request Period & Requirements
                  </h4>
                  <p className="mt-2">
                    All return or replacement requests must be submitted within 48 hours of delivery. Please provide:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                    <li className="flex items-center gap-2">• Your order number</li>
                    <li className="flex items-center gap-2">• Clear photos of the product and packaging</li>
                    <li className="flex items-center gap-2">• A brief explanation of the issue</li>
                  </ul>
                </div>

                {/* Refunds & Non-Returnable */}
                <div>
                  <h4 className="font-medium text-black text-base flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-gold" />
                    Refunds & Resolution
                  </h4>
                  <p className="mt-2">
                    Only online reported requests and issues will be entertained (not through the delivery person). As we currently operate on a Cash on Delivery (COD) basis, approved cases will generally be resolved through Product Replacement. Refunds may be issued in exceptional circumstances at Varoty's discretion.
                  </p>

                  <div className="mt-4 rounded-xl border border-red-200/60 bg-red-50/40 p-4 text-xs">
                    <p className="font-semibold text-red-950 uppercase tracking-wider flex items-center gap-1.5">
                      <XCircle className="h-3.5 w-3.5 text-red-600" />
                      Non-Returnable Items
                    </p>
                    <ul className="mt-1.5 space-y-1 text-red-900/90">
                      <li>• Opened or used fragrances</li>
                      <li>• Products damaged due to misuse</li>
                      <li>• Change of mind purchases</li>
                    </ul>
                    <p className="mt-2 text-[11px] text-red-800/80 italic">
                      Varoty reserves the right to refuse any return request that does not meet the above conditions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Concierge / Assistance Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-12 sm:mt-16 rounded-2xl bg-black p-6 sm:p-8 md:p-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 grain"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold border border-gold/30">
              <Award className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div>
              <h4 className="display text-xl sm:text-2xl text-white">Need Help With An Order or Policy?</h4>
              <p className="mt-1 text-xs sm:text-sm text-white/60">
                Our fragrance concierge team is ready to assist you with order verification, replacements, and inquiries.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/923160232011"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto text-center shrink-0 rounded-full bg-champagne px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-black hover:bg-champagne/90 transition-all shadow-lg shadow-champagne/20"
          >
            Contact Concierge
          </a>
        </motion.div>
      </div>
    </section>
  );
}

