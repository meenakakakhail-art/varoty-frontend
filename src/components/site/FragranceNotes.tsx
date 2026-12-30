import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bottle3D } from "./Bottle3D";
import { useProducts } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import brownleather from "@/assets/100/brownleather100card.webp";
import cowboy from "@/assets/100/cowboy100card.webp";
import crystal from "@/assets/100/crystal100card.webp";
import darknight from "@/assets/100/darknight100card.webp";
import grace from "@/assets/100/grace100card.webp";
import valentino from "@/assets/100/valentino100card.webp";
import vivid from "@/assets/100/vivid100card.webp";

const compositionImages: Record<string, string> = {
  brownleather,
  cowboy,
  crystal,
  darknight,
  grace,
  valentino,
  vivid,
};

export function FragranceNotes() {
  const { products } = useProducts();
  const [productIndex, setProductIndex] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  // Preload and decode all composition WebP images into browser cache so switching is instant
  useEffect(() => {
    Object.values(compositionImages).forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => { });
      }
    });
  }, []);

  const currentProduct = products[productIndex] ?? products[0]!;

  const handlePrev = () => {
    setActive(null);
    setProductIndex((prev) => (prev === 0 ? products.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActive(null);
    setProductIndex((prev) => (prev === products.length - 1 ? 0 : prev + 1));
  };

  const currentNotes = useMemo(() => {
    if (!currentProduct) return [];
    const top = currentProduct.notes.top || [];
    const heart = currentProduct.notes.heart || [];
    const base = currentProduct.notes.base || [];

    // Pick up to 2 from each category so all three types always appear
    const combined = [
      ...top.slice(0, 2).map((n) => ({ name: n, type: "Top Note", desc: "Top note — first impression & aura." })),
      ...heart.slice(0, 2).map((n) => ({ name: n, type: "Heart Note", desc: "Heart note — core bloom & body." })),
      ...base.slice(0, 2).map((n) => ({ name: n, type: "Base Note", desc: "Base note — lasting resin & warmth." })),
    ];

    const count = combined.length;
    return combined.map((item, idx) => ({
      ...item,
      angle: (360 / count) * idx - 90,
    }));
  }, [currentProduct]);

  if (!currentProduct) return null;

  return (
    <section className="relative overflow-hidden bg-black py-10 sm:py-12 grain md:py-14">
        <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="label text-softgold">The Composition</p>
                <h2 className="display mt-2 sm:mt-3 max-w-2xl text-[clamp(1.5rem,3vw,2.75rem)] leading-[1.08] text-white">
                  AN INTERACTIVE FRAGRANCE LABORATORY
                </h2>
            </div>

            {/* Current product indicator */}
            <div className="flex items-center gap-4">
                <span className="label text-xs text-white/75">
                  0{productIndex + 1} / 0{products.length}
                </span>
                <span className="display text-lg sm:text-2xl font-bold tracking-widest text-champagne">
                  {currentProduct.name}
                </span>
            </div>
          </div>

          <div className="relative mx-auto mt-6 sm:mt-8 aspect-square w-full max-w-[460px] lg:max-w-[500px] hidden sm:flex items-center justify-center">
            {/* Navigation Button Left (<) */}
            <button
              onClick={handlePrev}
              aria-label="Previous product notes"
              className="absolute left-1 sm:-left-4 md:-left-12 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 items-center justify-center rounded-full border border-champagne/40 bg-black/60 text-champagne backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-champagne hover:bg-champagne/20 hover:shadow-[0_0_24px_rgba(193,149,82,0.5)]"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 stroke-[1.5]" />
            </button>

            {/* Navigation Button Right (>) */}
            <button
              onClick={handleNext}
              aria-label="Next product notes"
              className="absolute right-1 sm:-right-4 md:-right-12 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 items-center justify-center rounded-full border border-champagne/40 bg-black/60 text-champagne backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-champagne hover:bg-champagne/20 hover:shadow-[0_0_24px_rgba(193,149,82,0.5)]"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 stroke-[1.5]" />
            </button>

            {/* Interactive Bottle Stage — keep all images mounted to prevent blink/flash on switch */}
            <div className="absolute inset-[22%]">
              {products.map((p, idx) => {
                const isCurrent = idx === productIndex;
                const imgSrc = compositionImages[p.slug] || p.image;
                return (
                  <div
                    key={p.slug}
                    aria-hidden={!isCurrent}
                    className={cn(
                      "absolute inset-0 transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform]",
                      isCurrent
                        ? "opacity-100 scale-100 z-10 pointer-events-auto"
                        : "opacity-0 scale-95 z-0 pointer-events-none",
                    )}
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    <Bottle3D
                      src={imgSrc}
                      alt={p.name}
                      className="h-full"
                      priority
                      decoding="sync"
                      glow={isCurrent ? "gold" : "none"}
                      particles={isCurrent ? 8 : 0}
                    />
                  </div>
                );
              })}
            </div>

            {/* Dynamic Notes mapped around bottle */}
            {currentNotes.map((n, i) => {
              const rad = (n.angle * Math.PI) / 180;
              const r = 39;
              const left = 50 + Math.cos(rad) * r;
              const top = 50 + Math.sin(rad) * r;
              const isActive = active === i;
              const dimmed = active !== null && !isActive;

              return (
                <motion.button
                  key={`${currentProduct.slug}-${n.name}`}
                  onClick={() => setActive(isActive ? null : i)}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 text-left z-20",
                    "transition-[filter,opacity] duration-300",
                    dimmed && "opacity-25 blur-[1.5px]",
                  )}
                  style={{ left: `${left}%`, top: `${top}%` }}
                  animate={{ scale: isActive ? 1.05 : 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 22 }}
                >
                  {/* Resting state: small glowing dot + name */}
                  <motion.div
                    animate={{ opacity: isActive ? 0 : 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center gap-1 pointer-events-none"
                  >
                    <span className="block h-1.5 w-1.5 rounded-full bg-champagne/60 shadow-[0_0_8px_rgba(193,149,82,0.8)]" />
                      <span className="label whitespace-nowrap text-white/80 text-[10px] sm:text-[11px]">
                        {n.name}
                      </span>
                  </motion.div>

                  {/* Hover/active state: full card appears with adaptive positioning */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.88, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.88, y: 6 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.6 }}
                        className={cn(
                          "absolute pb-2 pointer-events-none z-30",
                          left > 50 ? "-translate-x-3/4" : "-translate-x-1/4",
                          top > 50 ? "bottom-full mb-1" : "top-full mt-1"
                        )}
                      >
                        <div className="rounded-lg border border-champagne/25 bg-black/85 backdrop-blur-md px-3.5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[140px] max-w-[180px] sm:max-w-[190px]">
                          <p
                            className="label whitespace-nowrap text-champagne font-semibold text-xs sm:text-sm tracking-wider"
                            style={{ textShadow: "0 0 18px rgba(193,149,82,0.7)" }}
                          >
                            {n.name}
                          </p>
                          <p className="mt-0.5 text-[8px] sm:text-[9px] uppercase tracking-widest text-champagne/50 font-medium">
                            {n.type}
                          </p>
                          <p className="mt-1 text-[10px] sm:text-[11px] leading-relaxed text-white/70">
                            {n.desc}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}

            {/* connecting line */}
            {active !== null && currentNotes[active] && (
              <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full z-10">
                <motion.line
                  x1="50%"
                  y1="50%"
                  x2={`${50 + Math.cos((currentNotes[active]!.angle * Math.PI) / 180) * 30}%`}
                  y2={`${50 + Math.sin((currentNotes[active]!.angle * Math.PI) / 180) * 30}%`}
                  stroke="#C19552"
                  strokeWidth="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.7 }}
                  transition={{ duration: 0.5 }}
                />
              </svg>
            )}
          </div>

          {/* Mobile View (< sm) */}
          <div className="sm:hidden mt-8">
            <div className="relative flex items-center justify-center py-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous product notes"
                className="relative z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-champagne/40 bg-black/80 text-champagne backdrop-blur-md active:scale-95 transition-all touch-manipulation"
              >
                <ChevronLeft className="h-5 w-5 stroke-[1.5]" />
              </button>

                <div className="relative mx-2 h-60 w-44 max-w-[calc(100vw-7.5rem)] flex items-center justify-center">
                  {/* Single persistent gold glow behind stacked bottles */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(50% 45% at 50% 48%, #926F3470 0%, #926F3418 45%, transparent 72%)",
                    }}
                  />
                  {/* Keep all mobile images permanently mounted & GPU-decoded for zero-blink cross-fade */}
                  {products.map((p, idx) => {
                    const isCurrent = idx === productIndex;
                    const imgSrc = compositionImages[p.slug] || p.image;
                    return (
                      <img
                        key={p.slug + "-mob"}
                        src={imgSrc}
                        alt={p.name}
                        aria-hidden={!isCurrent}
                        loading="eager"
                        decoding="sync"
                        fetchPriority={isCurrent ? "high" : "auto"}
                        draggable={false}
                        className={cn(
                          "absolute inset-0 m-auto h-full w-full object-contain select-none transition-opacity duration-300 ease-out will-change-[opacity]",
                          isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none",
                        )}
                        style={{
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          transform: "translateZ(0)",
                        }}
                      />
                    );
                  })}
                  {/* Subtle ground shadow */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-[15%] bottom-1 h-4 rounded-[50%] blur-lg"
                    style={{
                      background: "radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.65), transparent)",
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next product notes"
                  className="relative z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-champagne/40 bg-black/80 text-champagne backdrop-blur-md active:scale-95 transition-all touch-manipulation"
                >
                  <ChevronRight className="h-5 w-5 stroke-[1.5]" />
                </button>
              </div>

              {/* Interactive Note Selector for Mobile */}
              <div className="mt-4 space-y-3">
                <p className="text-center text-[11px] uppercase tracking-widest text-champagne/60 font-medium">
                  Tap a note to explore
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {currentNotes.map((n, i) => {
                    const isActive = active === i;
                    return (
                      <button
                        key={`${currentProduct.slug}-mob-${n.name}`}
                        onClick={() => setActive(isActive ? null : i)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs transition-all duration-200 border min-h-[36px]",
                          isActive
                            ? "border-champagne bg-champagne/20 text-champagne font-medium shadow-[0_0_12px_rgba(193,149,82,0.4)]"
                            : "border-white/15 bg-white/5 text-white/70 active:bg-white/10"
                        )}
                      >
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-champagne/70 mr-1.5 align-middle" />
                        {n.name}
                      </button>
                    );
                  })}
                </div>

                {/* Note details card */}
                <AnimatePresence mode="wait">
                  {active !== null && currentNotes[active] && (
                    <motion.div
                      key={`detail-${active}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      className="mx-auto mt-4 max-w-sm rounded-xl border border-champagne/30 bg-black/80 backdrop-blur-md p-4 text-center shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
                    >
                      <p className="label text-champagne text-sm font-semibold tracking-wider">
                        {currentNotes[active]!.name}
                      </p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-widest text-champagne/60 font-medium">
                        {currentNotes[active]!.type}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-white/80">
                        {currentNotes[active]!.desc}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
        );
}
