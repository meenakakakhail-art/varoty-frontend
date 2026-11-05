/**
 * CardSkeleton — VAROTY
 * Card-sized shimmer placeholder. Use in product grids, dashboard stat cards,
 * and any card-list view while data is loading.
 */

interface CardSkeletonProps {
  /** Visual variant matching the use context */
  variant?: "product" | "stat" | "order" | "plain";
  /** Number of skeleton cards to render */
  count?: number;
  className?: string;
}

function ShimmerBar({ className }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded bg-white/5 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/8 before:to-transparent ${className ?? ""}`}
    />
  );
}

function ProductCard() {
  return (
    <div className="space-y-4">
      <ShimmerBar className="aspect-[3/4] w-full rounded-none" />
      <div className="space-y-2 px-1">
        <ShimmerBar className="h-5 w-3/4" />
        <ShimmerBar className="h-3 w-1/2" />
        <ShimmerBar className="h-4 w-1/4 mt-2" />
      </div>
    </div>
  );
}

function StatCard() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-4">
      <div className="flex items-center justify-between">
        <ShimmerBar className="h-4 w-24" />
        <ShimmerBar className="h-8 w-8 rounded-lg" />
      </div>
      <ShimmerBar className="h-8 w-32" />
      <ShimmerBar className="h-3 w-20" />
    </div>
  );
}

function OrderCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <ShimmerBar className="h-4 w-28" />
        <ShimmerBar className="h-5 w-20 rounded-full" />
      </div>
      <ShimmerBar className="h-3 w-40" />
      <ShimmerBar className="h-3 w-24" />
    </div>
  );
}

function PlainCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
      <ShimmerBar className="h-5 w-3/4" />
      <ShimmerBar className="h-4 w-full" />
      <ShimmerBar className="h-4 w-4/5" />
    </div>
  );
}

export function CardSkeleton({ variant = "plain", count = 1, className }: CardSkeletonProps) {
  const cards = Array.from({ length: count }).map((_, i) => {
    switch (variant) {
      case "product": return <ProductCard key={i} />;
      case "stat":    return <StatCard key={i} />;
      case "order":   return <OrderCard key={i} />;
      default:        return <PlainCard key={i} />;
    }
  });

  if (count === 1) return <div className={className}>{cards}</div>;

  return <>{cards}</>;
}
