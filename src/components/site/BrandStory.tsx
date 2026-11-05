import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { MagneticButton } from "./MagneticButton";
import { RevealLines, Reveal } from "./Reveal";
import atelier from "@/assets/atelier.jpg";

export function BrandStory() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <section ref={ref} className="relative bg-mist py-28 grain md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="relative grid items-center gap-10 lg:grid-cols-[0.95fr_1fr]">
          <div className="relative z-10 lg:pr-10">
            <h2 className="display text-2xl sm:text-4xl lg:text-[4.2vw] leading-tight text-ink">
              <RevealLines lines={["CRAFTED FOR THOSE", "WHO LEAVE AN"]} />
              <span className="gold-text block">IMPRESSION.</span>
            </h2>
            <Reveal index={2}>
              <p className="mt-6 sm:mt-10 max-w-md text-sm sm:text-base leading-relaxed text-muted-foreground">
                VAROTY was founded on a single refusal: never to compose for everyone. Our perfumer
                works with materials measured in grams, not litres — orris butter from Florence,
                agarwood aged in the highlands, rose picked before the sun.
              </p>
            </Reveal>
            <Reveal index={3}>
              <div className="mt-10">
                <MagneticButton to="/about" variant="outline">
                  Discover Our Story
                </MagneticButton>
              </div>
            </Reveal>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden lg:-ml-20">
            <motion.img
              src={atelier}
              alt="Perfumer at work in the atelier"
              loading="lazy"
              style={{ y }}
              className="absolute inset-0 h-[120%] w-full object-cover"
            />
            <div className="absolute inset-0 border border-black/5" />
          </div>
        </div>
      </div>
    </section>
  );
}
