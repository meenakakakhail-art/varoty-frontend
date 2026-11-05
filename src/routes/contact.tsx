import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { OrderTracker } from "@/components/site/OrderTracker";
import { MapPin, Mail, Phone, CheckCircle2, Package, MessageSquare } from "lucide-react";

import { ContactPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Order Tracking — VAROTY" },
      { name: "description", content: "Track your VAROTY fragrance order status or reach our private concierge." },
    ],
  }),
  pendingComponent: ContactPageSkeleton,
  component: ContactPage,
  validateSearch: (search: Record<string, unknown>): { tab?: string | undefined; order?: string | undefined } => ({
    tab: typeof search["tab"] === "string" ? (search["tab"] as string) : undefined,
    order: typeof search["order"] === "string" ? (search["order"] as string) : undefined,
  }),
});

function ContactPage() {
  const search = Route.useSearch();
  const [activeTab, setActiveTab] = useState<"track" | "inquiry">(
    search.tab === "inquiry" ? "inquiry" : "track"
  );
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email && form.message) {
      setSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-16 sm:pt-32 sm:pb-24 text-white grain">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <Reveal>
          <div className="max-w-3xl">
            <p className="label text-champagne">Customer Support & Dispatch</p>
            <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">Concierge & Order Tracking</h1>
            <p className="mt-3 sm:mt-4 text-white/60 leading-relaxed text-sm md:text-base">
              Track the live progress of your hand-poured fragrance formulation or contact the VAROTY concierge.
            </p>
          </div>
        </Reveal>

        {/* Tab Switcher */}
        <div className="mt-8 sm:mt-10 flex flex-wrap border-b border-white/10 pb-4 gap-3 sm:gap-4">
          <button
            onClick={() => setActiveTab("track")}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs uppercase tracking-widest transition-all duration-300 border ${
              activeTab === "track"
                ? "border-champagne bg-champagne/15 text-champagne font-semibold shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Track Order</span>
          </button>

          <button
            onClick={() => setActiveTab("inquiry")}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs uppercase tracking-widest transition-all duration-300 border ${
              activeTab === "inquiry"
                ? "border-champagne bg-champagne/15 text-champagne font-semibold shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>Concierge Inquiry</span>
          </button>
        </div>

        {/* TAB 1: ORDER TRACKING */}
        {activeTab === "track" && (
          <div className="mt-8 sm:mt-12 space-y-12 sm:space-y-16">
            <OrderTracker />
          </div>
        )}

        {/* TAB 2: INQUIRY & BOUTIQUE INFO */}
        {activeTab === "inquiry" && (
          <div className="mt-8 sm:mt-12 grid gap-8 sm:gap-12 lg:grid-cols-2">
            {/* Contact Form */}
            <Reveal>
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-8 md:p-10 backdrop-blur-xl">
                {submitted ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <CheckCircle2 className="h-16 w-16 text-champagne" strokeWidth={1.5} />
                    <h3 className="display mt-6 text-2xl text-white">Inquiry Received</h3>
                    <p className="mt-3 max-w-sm text-sm text-white/60">
                      Thank you for contacting VAROTY. A private fragrance advisor will respond within 24 hours.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: "", email: "", subject: "", message: "" });
                      }}
                      className="mt-8 rounded-full border border-champagne/40 px-6 py-2.5 text-xs uppercase tracking-widest text-champagne hover:bg-champagne/10"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="label text-xs text-white/50 block mb-2">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Eleanor Vance"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-champagne focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="label text-xs text-white/50 block mb-2">Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="eleanor@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-champagne focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="label text-xs text-white/50 block mb-2">Subject</label>
                      <input
                        type="text"
                        placeholder="Boutique Appointment / Bespoke Order"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-champagne focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="label text-xs text-white/50 block mb-2">Message *</label>
                      <textarea
                        required
                        rows={5}
                        placeholder="How may our fragrance advisors assist you?"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-champagne focus:outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-lg bg-champagne py-3.5 text-xs font-semibold uppercase tracking-widest text-black transition-all hover:bg-champagne/90"
                    >
                      Submit Inquiry
                    </button>
                  </form>
                )}
              </div>
            </Reveal>

            {/* Boutique Locations & Info */}
            <Reveal>
              <div className="space-y-10">
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-xl space-y-6">
                  <h3 className="display text-2xl text-white">VAROTY OUTLET</h3>

                  <div className="space-y-6 text-sm">
                    <div className="flex gap-4">
                      <MapPin className="h-5 w-5 text-champagne shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-white">VAROTY OUTLET</p>
                        <p className="text-white/60">Plot 10/3 Block F, Nazimabad Block 2, Karachi, Pakistan.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Mail className="h-5 w-5 text-champagne shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-white">VAROTY EMAIL</p>
                        <p className="text-white/60">usman@varoty.com</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Phone className="h-5 w-5 text-champagne shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-white">Telephone</p>
                        <p className="text-white/60">+92 316 0232011</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        )}

        {/* Global Boutique Footer Info when on Track tab */}
        {activeTab === "track" && (
          <div className="mt-16 rounded-2xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-xl">
            <h3 className="display text-xl text-white">Need Personal Concierge Assistance?</h3>
            <p className="mt-2 text-xs sm:text-sm text-white/60">
              For priority questions regarding courier delivery times or custom batch aging, contact our Karachi outlet directly at <a href="tel:+923160232011" className="text-champagne font-semibold">+92 316 0232011</a> or email <a href="mailto:usman@varoty.com" className="text-champagne font-semibold">usman@varoty.com</a>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

