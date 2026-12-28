import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Reveal } from "@/components/site/Reveal";
import adimage from "@/assets/adimage.webp";
import { FlaskConical, Leaf, Clock3, Award, Gem, Users } from "lucide-react";

import { AboutPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About VAROTY" },
      {
        name: "description",
        content:
          "Learn about the heritage, craftsmanship, Grasse-inspired formulation philosophy, and rare materials of VAROTY an independent luxury fragrance house based in Karachi.",
      },
    ],
  }),
  pendingComponent: AboutPageSkeleton,
  component: AboutPage,
});

const values = [
  {
    icon: FlaskConical,
    title: "Scientific Precision",
    desc: "Every formula begins with a GC-MS analysis of raw materials. Concentrations are calculated to the milligram, not estimated.",
  },
  {
    icon: Leaf,
    title: "Rare Naturals",
    desc: "We source Laotian oud, Bulgarian rose absolute, ambergris tincture, and Grasse iris concrete materials that form the spine of every composition.",
  },
  {
    icon: Clock3,
    title: "Six Month Maceration",
    desc: "Our formulas mature for a minimum of six months in sealed glass carboys, allowing each accord to harmonize before bottling.",
  },
  {
    icon: Award,
    title: "Limited Numbers",
    desc: "Each batch is numbered and capped. Once a lot is gone, it's gone. No reformulations, no synthetic shortcutting.",
  },
  {
    icon: Gem,
    title: "Hand-Cut Flacons",
    desc: "The bottle is not packaging it is part of the composition. Each vessel is inspected and filled by hand.",
  },
  {
    icon: Users,
    title: "No Mass Market",
    desc: "VAROTY does not distribute through department stores. Direct only keeps quality control absolute and the experience personal.",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-white grain">

      {/* Hero / Composed Without Compromise */}
      <section className="relative pt-24 pb-14 sm:pt-36 sm:pb-20 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 50% at 60% 40%, #926F3426 0%, transparent 70%), #000",
          }}
        />
        <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
          <div className="grid gap-10 sm:gap-16 lg:grid-cols-2 items-center">
            <Reveal>
              <div className="space-y-4 sm:space-y-6 text-white/60 leading-relaxed text-sm sm:text-base">
                <h1 className="display text-3xl sm:text-5xl lg:text-6xl text-white">
                  Composed Without Compromise
                </h1>
                <p>
                  Founded on the belief that a scent should become a personal identity rather than a fleeting trend.
                  Our collection brings together modern fragrance profiles with a refined sense of luxury, offering
                  perfumes designed to become a signature part of your everyday presence.
                </p>
                <p>
                  Unlike commercial mass market fragrances, our formulas mature for a minimum of six months in
                  custom glass carboys, allowing complex resins, accords, and natural oils to harmonize into a
                  singular, lasting olfactory veil.
                </p>
                <p>
                  We are based in Karachi, and every decision sourcing, formulation, maceration, testing,
                  and bottling is made here, in house, under a single standard of quality.
                </p>
              </div>
            </Reveal>

            <Reveal index={1}>
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl aspect-[3/2] group">
                <img
                  src={adimage}
                  alt="VAROTY Collection — hand-filled flacons"
                  className="h-full w-full object-cover grayscale transition-[filter,transform] duration-700 ease-in-out group-hover:grayscale-0 group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{ background: "radial-gradient(55% 45% at 50% 60%, #926F3420, transparent 70%)" }}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-14 sm:py-24 border-t border-white/10">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
          <Reveal>
            <p className="label text-champagne">What we stand for</p>
            <h2 className="display mt-3 sm:mt-4 text-2xl sm:text-5xl text-white">Our Principles</h2>
          </Reveal>

          <div className="mt-10 sm:mt-16 grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7 hover:border-[#D4AF37]/30 hover:bg-[#D4AF37]/5 transition-all duration-500"
              >
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/5 text-[#D4AF37]/70 group-hover:text-[#D4AF37] transition-colors">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.2} />
                </div>
                <h3 className="display mt-4 sm:mt-5 text-lg sm:text-xl text-white">{title}</h3>
                <p className="mt-2 sm:mt-3 text-xs sm:text-sm leading-relaxed text-white/50">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-white/10">
        <div className="mx-auto max-w-[1600px] px-6 md:px-12 flex flex-col items-center text-center">
          <Reveal>
            <p className="label text-champagne">Ready to discover?</p>
            <h2 className="display mt-4 text-2xl sm:text-4xl lg:text-5xl text-white">Find Your Signature</h2>
            <p className="mt-6 text-sm text-white/50 max-w-md leading-relaxed">
              Every fragrance in the VAROTY catalogue is available direct no intermediaries, no substitutions.
            </p>
          </Reveal>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center w-full sm:w-auto max-w-sm sm:max-w-none">
            <Link
              to="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 label bg-gold text-white hover:bg-[oklch(0.50_0.09_76.5)] transition-colors duration-300 text-center"
            >
              <span>Shop All Fragrances</span>
              <span>&rarr;</span>
            </Link>
            <Link
              to="/wishlist"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 label border border-white/35 text-white hover:bg-gold hover:border-gold hover:text-white transition-colors duration-300 text-center"
            >
              Custom Fragrance
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
