import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Bottle3D } from "./Bottle3D";
import { MagneticButton } from "./MagneticButton";
import hero from "@/assets/100/valentino100card.webp";

const headline = ["A SCENT", "THAT BECOMES", "AN IDENTITY."];

export function Hero3D() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bottleY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-black grain">
      <motion.div
        aria-hidden
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        style={{
          background:
            "radial-gradient(60% 55% at 70% 45%, #926F3438 0%, transparent 65%), radial-gradient(45% 40% at 20% 80%, #C1955218 0%, transparent 70%), #000",
        }}
      />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1600px] items-center gap-6 px-4 pb-12 pt-20 sm:px-6 sm:pb-14 sm:pt-24 md:px-10 lg:grid-cols-[1fr_0.9fr] lg:pt-20">
        <motion.div style={{ y: textY, opacity: fade }} className="relative z-10">
          <motion.p
            className="label text-champagne"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.9 }}
          >
            The Art of Fragrance
          </motion.p>

          <h1 className="display mt-5 sm:mt-8 text-[clamp(1.9rem,6.5vw,5.25rem)] leading-[1.02] tracking-[0.02em] text-white">
            {headline.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.55 + i * 0.16, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                >
                  {i === 2 ? <span className="gold-text">{line}</span> : line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-5 sm:mt-8 max-w-md text-sm sm:text-base leading-relaxed text-white/75"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 1 }}
          >
            A house of rare materials, aged compositions and flacons cut by hand. Signature fragrances for those who leave an impression.
          </motion.p>

          <motion.div
            className="mt-7 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <MagneticButton to="/shop">Explore Collection</MagneticButton>
            <MagneticButton to="/about" variant="outline-light" arrow={false}>
              Discover the Story
            </MagneticButton>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: bottleY }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[30vh] min-h-[210px] sm:h-[38vh] lg:h-[58vh] flex items-center justify-center"
        >
          <Bottle3D src={hero} alt="valentinobg" priority particles={12} className="h-full w-full" />
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        style={{ opacity: fade }}
      >
        <span className="label text-white/45">Scroll</span>
        <motion.div
          className="mx-auto mt-3 h-12 w-px bg-gradient-to-b from-champagne to-transparent"
          animate={{ scaleY: [0.4, 1, 0.4] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "top" }}
        />
      </motion.div>
    </section>
  );
}
