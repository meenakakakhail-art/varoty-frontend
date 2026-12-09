import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Reveal } from "@/components/site/Reveal";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { PackageCheck, Clock, User, ArrowRight, Lock } from "lucide-react";
import { AccountPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account — VAROTY" },
      { name: "description", content: "Manage your VAROTY account, view order history and profile." },
    ],
  }),
  component: AccountPage,
});

type SessionUser = {
  email: string | null;
  id: string;
};

function AccountPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ email: session.user.email ?? null, id: session.user.id });
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ? { email: session.user.email ?? null, id: session.user.id } : null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  if (loading) {
    return <AccountPageSkeleton />;
  }

  /* ── Guest / not logged in ── */
  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white grain pt-24 pb-16 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
          <Reveal>
            <p className="label text-champagne">Customer Area</p>
            <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">My Account</h1>
          </Reveal>

          <div className="mt-12 sm:mt-20 grid gap-8 sm:gap-12 lg:grid-cols-2 items-center">
            {/* Guest notice */}
            <Reveal>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8 space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 text-[#D4AF37]">
                  <Lock className="h-6 w-6" strokeWidth={1.2} />
                </div>
                <div>
                  <h2 className="display text-2xl text-white">Sign in to continue</h2>
                  <p className="mt-3 text-sm leading-relaxed text-white/50">
                    Access your order history, manage your profile, and track active deliveries with a VAROTY account.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    "Full order history & status",
                    "Saved delivery addresses",
                    "Bespoke fragrance consultations",
                    "Early access to limited drops",
                  ].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3 text-sm text-white/60">
                      <div className="h-1 w-1 rounded-full bg-[#D4AF37]/60" />
                      {benefit}
                    </div>
                  ))}
                </div>

                {/* Coming soon — full auth for customers is a future phase */}
                <div className="pt-2">
                  <div className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white/40 font-mono tracking-widest">
                    <Clock className="h-4 w-4" />
                    Customer login — coming soon
                  </div>
                  <p className="mt-3 text-xs text-white/30">
                    Meanwhile, track your order via{" "}
                    <Link to="/contact" className="text-[#D4AF37]/70 hover:text-[#D4AF37] underline underline-offset-2">
                      our contact page
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </Reveal>

            {/* What to expect */}
            <Reveal index={1}>
              <div className="space-y-8">
                <h2 className="display text-3xl text-white">Your VAROTY Experience</h2>
                {[
                  {
                    icon: PackageCheck,
                    title: "Track Every Order",
                    desc: "Real-time status from confirmation to your door.",
                  },
                  {
                    icon: User,
                    title: "Saved Profiles",
                    desc: "One-click checkout with saved addresses and preferences.",
                  },
                  {
                    icon: ArrowRight,
                    title: "Exclusive Access",
                    desc: "First to know about limited editions and bespoke slots.",
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-5">
                    <div className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/5 text-[#D4AF37]/60">
                      <Icon className="h-4 w-4" strokeWidth={1.2} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white/80">{title}</h3>
                      <p className="mt-1 text-sm text-white/40 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    );
  }

  /* ── Authenticated user (admin or customer) ── */
  return (
    <div className="min-h-screen bg-black text-white grain pt-24 pb-16 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <Reveal>
          <p className="label text-champagne">Your Account</p>
          <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">
            {user.email?.split("@")[0] ?? "Profile"}
          </h1>
          <p className="mt-2 sm:mt-3 text-sm text-white/40">{user.email}</p>
        </Reveal>

        {/* Profile overview */}
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {[
            { label: "Order History", value: "—", note: "Full history coming soon" },
            { label: "Saved Addresses", value: "—", note: "Address management coming soon" },
            { label: "Account Type", value: "Customer", note: "Standard access" },
          ].map(({ label, value, note }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-2"
            >
              <p className="label text-white/40">{label}</p>
              <p className="display text-3xl text-white">{value}</p>
              <p className="text-xs text-white/30">{note}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick links */}
        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            to="/shop"
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-medium tracking-widest uppercase bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black hover:opacity-90 transition-opacity"
          >
            Shop Collection
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/contact"
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-medium tracking-widest uppercase border border-white/20 text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
