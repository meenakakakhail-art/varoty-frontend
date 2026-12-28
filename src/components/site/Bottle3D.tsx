import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * CSS/GPU based pseudo-3D bottle stage.
 * Interactive 360° click rotation, hover translation (up/down/left/right),
 * parallax tilt, gold atmospheric lighting, reflection & drifting particles.
 */
export function Bottle3D({
  src,
  alt,
  className,
  glow = "gold",
  drag = false,
  priority = false,
  particles = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  glow?: "gold" | "soft" | "none";
  drag?: boolean;
  priority?: boolean;
  particles?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  // Hover position translation (follows mouse arrow up, down, left, right)
  const moveX = useSpring(useTransform(mx, [-1, 1], [-45, 45]), { stiffness: 110, damping: 18 });
  const moveY = useSpring(useTransform(my, [-1, 1], [-45, 45]), { stiffness: 110, damping: 18 });

  // Hover 3D parallax tilt
  const rotY = useSpring(useTransform(mx, [-1, 1], [-20, 20]), { stiffness: 110, damping: 18 });
  const rotX = useSpring(useTransform(my, [-1, 1], [15, -15]), { stiffness: 110, damping: 18 });
  const shine = useTransform(mx, [-1, 1], ["15%", "85%"]);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.8))));
    my.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.8))));
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const handleBottleClick = () => {
    setSpinCount((prev) => prev + 1);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("bottle-stage relative select-none cursor-pointer", className)}
    >
      {glow !== "none" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              glow === "gold"
                ? "radial-gradient(45% 40% at 50% 45%, #926F3470 0%, #926F3418 45%, transparent 72%)"
                : "radial-gradient(50% 45% at 50% 50%, #C1955230 0%, transparent 70%)",
          }}
        />
      )}

      {particles > 0 && !reduced && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {Array.from({ length: particles }).map((_, i) => (
            <span
              key={i}
              className="absolute h-[3px] w-[3px] rounded-full bg-champagne/70"
              style={{
                left: `${(i * 37) % 100}%`,
                bottom: `${(i * 17) % 60}%`,
                ["--dx" as string]: `${((i % 5) - 2) * 18}px`,
                animation: `drift ${9 + (i % 6)}s linear ${i * 0.7}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      <motion.div
        className="relative h-full w-full flex items-center justify-center"
        style={{
          x: reduced ? 0 : moveX,
          y: reduced ? 0 : moveY,
          rotateY: reduced ? 0 : rotY,
          rotateX: reduced ? 0 : rotX,
          transformStyle: "preserve-3d",
        }}
        drag={drag ? "x" : false}
        dragElastic={0.12}
        dragConstraints={{ left: 0, right: 0 }}
      >
        <motion.img
          src={src}
          alt={alt}
          onClick={handleBottleClick}
          animate={{ rotateY: spinCount * 360 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="relative z-10 mx-auto max-h-full max-w-full object-contain drop-shadow-[0_45px_60px_rgba(0,0,0,0.55)] cursor-pointer active:scale-95 transition-transform"
          style={{ animation: reduced ? undefined : "float-slow 7s ease-in-out infinite" }}
        />
        {/* metallic sweep */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay"
          style={{
            background: useTransform(
              shine,
              (v) =>
                `radial-gradient(30% 40% at ${v} 30%, rgba(255,246,222,0.55), transparent 70%)`,
            ),
          }}
        />
      </motion.div>

      {/* contact shadow + reflection */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[18%] bottom-[2%] h-6 rounded-[50%] blur-xl"
        style={{ background: "radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.65), transparent)" }}
      />
    </div>
  );
}
