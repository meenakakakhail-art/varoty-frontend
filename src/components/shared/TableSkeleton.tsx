/**
 * TableSkeleton — VAROTY Admin
 * Renders a shimmer table placeholder for admin data tables while data loads.
 */

interface TableSkeletonProps {
  /** Number of rows to render */
  rows?: number;
  /** Number of columns to render */
  cols?: number;
}

function ShimmerBar({ className }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded bg-white/5 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/8 before:to-transparent ${className ?? ""}`}
    />
  );
}

export function TableSkeleton({ rows = 8, cols = 5 }: TableSkeletonProps) {
  return (
    <div
      className="w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]"
      aria-busy="true"
      aria-label="Loading table data"
      role="table"
    >
      {/* Header row */}
      <div className="flex items-center gap-4 border-b border-white/10 px-6 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <ShimmerBar
            key={i}
            className={`h-3 ${i === 0 ? "w-32" : i === cols - 1 ? "w-16 ml-auto" : "w-24"}`}
          />
        ))}
      </div>

      {/* Data rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex items-center gap-4 border-b border-white/5 px-6 py-4 last:border-0"
        >
          {/* Checkbox / avatar placeholder */}
          <ShimmerBar className="h-8 w-8 rounded-lg shrink-0" />

          {Array.from({ length: cols - 1 }).map((_, colIdx) => (
            <ShimmerBar
              key={colIdx}
              className={`h-3 ${
                colIdx === 0
                  ? "w-36"
                  : colIdx === cols - 2
                    ? "w-16 ml-auto"
                    : "w-24"
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
