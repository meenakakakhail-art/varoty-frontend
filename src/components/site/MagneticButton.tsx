import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  to?: string;
  params?: Record<string, string>;
  onClick?: () => void;
  variant?: "gold" | "outline" | "outline-light" | "ghost";
  className?: string;
  arrow?: boolean;
  type?: "button" | "submit";
};

const styles: Record<string, string> = {
  gold: "bg-gold text-white hover:bg-[oklch(0.50_0.09_76.5)]",
  outline: "border border-ink/25 text-ink hover:bg-gold hover:border-gold hover:text-white",
  "outline-light":
    "border border-white/35 text-white hover:bg-gold hover:border-gold hover:text-white",
  ghost: "text-champagne hover:text-gold",
};

export function MagneticButton({
  children,
  to,
  params,
  onClick,
  variant = "gold",
  className,
  arrow = true,
  type = "button",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setOffset({
      x: (e.clientX - (r.left + r.width / 2)) * 0.22,
      y: (e.clientY - (r.top + r.height / 2)) * 0.35,
    });
  };

  const inner = (
    <span className="inline-flex items-center gap-3">
      <span>{children}</span>
      {arrow && (
        <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">
          &#8594;
        </span>
      )}
    </span>
  );

  const classes = cn(
    "group inline-flex items-center justify-center px-8 py-4 label transition-colors duration-500",
    styles[variant],
    className,
  );

  return (
    <motion.div
      ref={ref}
      data-cursor="cta"
      className="inline-block"
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 220, damping: 18, mass: 0.4 }}
    >
      {to ? (
        <Link to={to} params={params as never} className={classes} onClick={onClick}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className={classes}>
          {inner}
        </button>
      )}
    </motion.div>
  );
}
