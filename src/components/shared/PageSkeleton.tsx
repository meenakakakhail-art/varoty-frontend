/**
 * PageSkeleton — VAROTY
 * Full-page shimmer loading state in the site's luxury dark/gold palette.
 * Use on any route-level component while async data is loading.
 */

interface PageSkeletonProps {
  /** Show a minimal variant (no section blocks, just a spinner) */
  minimal?: boolean;
}

function ShimmerBar({ className }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded bg-white/5 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/8 before:to-transparent ${className ?? ""}`}
    />
  );
}

export function PageSkeleton({ minimal = false }: PageSkeletonProps) {
  if (minimal) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-full border border-[#D4AF37]/30 animate-ping" />
            <div className="w-10 h-10 rounded-full border border-[#D4AF37]/60 flex items-center justify-center">
              <span className="font-serif text-[#D4AF37] text-lg font-bold">V</span>
            </div>
          </div>
          <p className="text-[10px] tracking-widest uppercase text-white/30 font-mono animate-pulse">
            Loading…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 grain" aria-busy="true" aria-label="Loading page content">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12">
        {/* Page header skeleton */}
        <div className="max-w-2xl space-y-4">
          <ShimmerBar className="h-3 w-24" />
          <ShimmerBar className="h-10 w-72 sm:w-96" />
          <ShimmerBar className="h-4 w-full max-w-md" />
          <ShimmerBar className="h-4 w-4/5 max-w-sm" />
        </div>

        {/* Content grid skeleton */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * CardSkeleton — product-card sized shimmer block.
 * Exported here for convenience; also available from CardSkeleton.tsx.
 */
export function CardSkeleton() {
  return (
    <div className="space-y-4">
      <ShimmerBar className="aspect-[3/4] w-full rounded-none" />
      <div className="space-y-2 px-1">
        <ShimmerBar className="h-5 w-3/4" />
        <ShimmerBar className="h-3 w-1/2" />
        <ShimmerBar className="h-4 w-1/4" />
      </div>
    </div>
  );
}
