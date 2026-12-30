import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { formatPrice } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";
import { Reveal, RevealLines } from "./Reveal";
import { MagneticButton } from "./MagneticButton";

const offsets = ["lg:mt-0", "lg:mt-6", "lg:mt-3"];

export function SignatureCollection() {
  const { products } = useProducts();
  const featured = [products[0], products[2], products[3]].filter(
    (p): p is (typeof products)[number] => p !== undefined,
  );
  return (
    <section className="relative bg-white py-10 sm:py-12 md:py-14">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="display text-[clamp(1.65rem,3.6vw,3.75rem)] leading-[1.06] text-gold">
            <RevealLines lines={["THE SIGNATURE", "COLLECTION"]} />
          </h2>
        </div>

        <div className="mt-6 sm:mt-8 w-full grid gap-8 sm:gap-12 lg:gap-24 xl:gap-36 lg:grid-cols-3">
          {featured.map((p, i) => (
            <motion.div
              key={p.slug}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className={`group ${offsets[i]}`}
            >
              <Link
                to="/product/$slug"
                params={{ slug: p.slug }}
                data-cursor="product"
                className="relative block"
              >
                <div className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center">
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 z-10 pointer-events-none"
                    style={{
                      background: "radial-gradient(55% 45% at 50% 65%, #926F3426, transparent 72%)",
                    }}
                  />
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center block transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <span className="absolute bottom-4 left-4 label text-white/70 z-20">
                    0{i + 1}
                  </span>
                </div>

                <div className="mt-3 sm:mt-4 flex items-baseline justify-between border-t border-hairline pt-2.5 sm:pt-3.5">
                  <div>
                    <h3 className="display text-lg sm:text-2xl lg:text-3xl tracking-[0.08em]">{p.name}</h3>
                    <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-widest text-champagne">{p.family}</p>
                  </div>
                  <span className="text-sm sm:text-base text-gold font-medium">{formatPrice(p.price)}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground lg:max-h-0 lg:overflow-hidden lg:opacity-0 lg:transition-all lg:duration-700 lg:group-hover:max-h-32 lg:group-hover:opacity-100">
                  {p.tagline}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>

        <Reveal className="mt-6 sm:mt-8 flex justify-center">
          <MagneticButton to="/shop" variant="outline">
            View All Fragrances
          </MagneticButton>
        </Reveal>
      </div>
    </section>
  );
}
