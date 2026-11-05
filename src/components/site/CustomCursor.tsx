import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "product" | "cta">("default");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.3 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = (e.target as HTMLElement)?.closest?.("[data-cursor]") as HTMLElement | null;
      setMode((target?.dataset['cursor'] as "product" | "cta") ?? "default");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!enabled) return null;

  const size = mode === "product" ? 76 : mode === "cta" ? 44 : 14;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden items-center justify-center rounded-full border md:flex"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
      animate={{
        width: size,
        height: size,
        borderColor: mode === "default" ? "rgba(193,149,82,0.7)" : "#C19552",
        backgroundColor: mode === "cta" ? "rgba(146,111,52,0.9)" : "rgba(146,111,52,0.12)",
      }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
    >
      {mode === "product" && (
        <span className="label text-[9px] text-white" style={{ letterSpacing: "0.25em" }}>
          VIEW
        </span>
      )}
    </motion.div>
  );
}
