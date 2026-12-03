import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { formatPrice } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";

export function ProductExplorer() {
  const { products } = useProducts();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-78%"]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(products.length - 1, Math.floor(v * products.length)));
  });

  return (
    <section ref={ref} className="relative h-[420vh] bg-black" aria-label="Product explorer">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden grain">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: "radial-gradient(55% 50% at 50% 50%, #926F3426 0%, transparent 70%), #000",
          }}
        />

        <div className="relative z-10 flex items-baseline justify-between px-5 md:px-10">
          <p className="label text-softgold">The Explorer</p>
          <p className="label text-white/45">
            0{active + 1} / 0{products.length}
          </p>
        </div>

        <motion.div
          style={{ x }}
          className="relative z-10 mt-10 flex gap-8 pl-5 md:gap-16 md:pl-10"
        >
          {products.map((p, i) => (
            <Link
              key={p.slug}
              to="/product/$slug"
              params={{ slug: p.slug }}
              data-cursor="product"
              className="group w-[74vw] shrink-0 sm:w-[46vw] lg:w-[30vw]"
            >
              <div className="relative h-[46vh] border border-white/10 transition-colors duration-700 group-hover:border-champagne/50">
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-40 transition-opacity duration-700 group-hover:opacity-100"
                  style={{
                    background: "radial-gradient(50% 45% at 50% 60%, #926F3455, transparent 72%)",
                  }}
                />
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="relative mx-auto h-full w-auto object-contain py-8 transition-transform duration-[1200ms] group-hover:scale-105"
                />
              </div>
              <div className="mt-6 flex items-baseline justify-between border-t border-white/10 pt-4">
                <div>
                  <h3 className="display text-2xl tracking-[0.12em] text-white">{p.name}</h3>
                  <p className="mt-1 label text-softgold">{p.family}</p>
                </div>
                <span className="text-sm text-champagne">{formatPrice(p.price)}</span>
              </div>
              <p className="mt-3 text-xs text-white/45">{p.notes.top.join(" · ")}</p>
            </Link>
          ))}
        </motion.div>

        <div className="relative z-10 mt-12 px-5 md:px-10">
          <div className="h-px w-full bg-white/12">
            <motion.div
              className="h-px bg-champagne"
              style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
