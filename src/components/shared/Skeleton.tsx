import { cn } from "@/lib/utils";

// ─── Base shimmer block ───────────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-white/[0.06]",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:bg-gradient-to-r before:from-transparent before:via-white/[0.08] before:to-transparent",
        "before:animate-[shimmer_1.6s_infinite]",
        className
      )}
    />
  );
}

// ─── USER-FACING SKELETONS ────────────────────────────────────────────────────

/** Product card skeleton */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 border border-white/5 bg-black p-3.5 sm:p-4">
      <Skeleton className="aspect-[4/5] w-full rounded-none bg-white/5" />
      <div className="space-y-2 px-1 pt-2">
        <Skeleton className="h-4 w-2/3 bg-white/10" />
        <Skeleton className="h-3 w-1/3 bg-white/10" />
        <Skeleton className="h-8 w-full mt-2 bg-white/5" />
      </div>
    </div>
  );
}

/** Shop grid skeleton */
export function ShopPageSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="min-h-screen bg-black pt-24 pb-16 sm:pt-32 sm:pb-24 text-white">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <div className="max-w-2xl space-y-3">
          <Skeleton className="h-3 w-20 bg-white/10" />
          <Skeleton className="h-10 sm:h-14 w-64 bg-white/10" />
          <Skeleton className="h-4 w-96 bg-white/10" />
        </div>
        <div className="mt-10 flex gap-3 pb-6 border-b border-white/10">
          {["All", "Men", "Women", "Unisex"].map((l) => (
            <Skeleton key={l} className="h-8 w-20 rounded-full bg-white/10" />
          ))}
        </div>
        <div className="mt-8 sm:mt-12 max-w-[1240px] mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
          {Array.from({ length: count }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Product detail page skeleton */
export function ProductPageSkeleton() {
  return (
    <section className="bg-white pt-16 sm:pt-[74px]">
      <div className="mx-auto grid max-w-[1600px] gap-8 sm:gap-14 px-4 sm:px-5 py-8 sm:py-16 md:px-10 lg:grid-cols-2 lg:py-24">
        <Skeleton className="aspect-square w-full max-w-[500px] mx-auto rounded-xl bg-black/10" />
        <div className="space-y-5 lg:pl-8">
          <Skeleton className="h-3 w-32 bg-black/10" />
          <Skeleton className="h-12 w-3/4 bg-black/10" />
          <Skeleton className="h-4 w-28 bg-black/10" />
          <Skeleton className="h-4 w-full bg-black/10" />
          <Skeleton className="h-4 w-5/6 bg-black/10" />
          <Skeleton className="h-4 w-4/6 bg-black/10" />
          <div className="flex gap-3 pt-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-20 rounded-full bg-black/10" />
            ))}
          </div>
          <Skeleton className="h-14 w-full rounded-xl bg-black/10 mt-4" />
        </div>
      </div>
    </section>
  );
}

/** Cart page skeleton */
export function CartPageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-28 pb-20 text-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <Skeleton className="h-10 w-40 bg-white/10 mb-8" />
        <div className="grid lg:grid-cols-[1fr_340px] gap-10">
          <div className="space-y-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-5 p-5 bg-white/5 rounded-2xl border border-white/10">
                <Skeleton className="w-20 h-20 rounded-xl bg-white/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 bg-white/10" />
                  <Skeleton className="h-3 w-24 bg-white/10" />
                  <Skeleton className="h-8 w-28 rounded-lg bg-white/10 mt-3" />
                </div>
                <Skeleton className="h-5 w-16 bg-white/10" />
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-64 rounded-2xl bg-white/10" />
            <Skeleton className="h-12 rounded-xl bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Account page skeleton */
export function AccountPageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-28 pb-20 text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-8 space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton className="w-16 h-16 rounded-full bg-white/10" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40 bg-white/10" />
            <Skeleton className="h-3 w-56 bg-white/10" />
          </div>
        </div>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-2xl bg-white/10" />
        ))}
      </div>
    </div>
  );
}

/** Wishlist page skeleton */
export function WishlistPageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-28 pb-20 text-white">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <Skeleton className="h-10 w-40 bg-white/10 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** About page skeleton */
export function AboutPageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-20 text-white space-y-24">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-12 grid lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-5">
          <Skeleton className="h-3 w-20 bg-white/10" />
          <Skeleton className="h-12 w-4/5 bg-white/10" />
          <Skeleton className="h-4 w-full bg-white/10" />
          <Skeleton className="h-4 w-3/4 bg-white/10" />
          <Skeleton className="h-4 w-5/6 bg-white/10" />
        </div>
        <Skeleton className="aspect-square rounded-2xl bg-white/10" />
      </div>
      <div className="mx-auto max-w-[1600px] px-4 sm:px-12 grid sm:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 rounded-2xl bg-white/10" />
        ))}
      </div>
    </div>
  );
}

/** Contact page skeleton */
export function ContactPageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-20 text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-8 space-y-6">
        <Skeleton className="h-12 w-64 bg-white/10" />
        <Skeleton className="h-4 w-full bg-white/10" />
        <div className="space-y-4 mt-8">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 rounded-xl bg-white/10" />
          ))}
          <Skeleton className="h-32 rounded-xl bg-white/10" />
          <Skeleton className="h-12 rounded-xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/** Checkout page skeleton */
export function CheckoutPageSkeleton() {
  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-8 grid lg:grid-cols-[1fr_360px] gap-12">
        <div className="space-y-6">
          <Skeleton className="h-8 w-48 bg-black/10" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl bg-black/10" />
          ))}
          <Skeleton className="h-6 w-40 bg-black/10 mt-4" />
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl bg-black/10" />
          ))}
          <Skeleton className="h-14 rounded-xl bg-black/10" />
        </div>
        <div>
          <Skeleton className="h-80 rounded-2xl bg-black/10" />
        </div>
      </div>
    </div>
  );
}

/** Order confirmation skeleton */
export function OrderConfirmationSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-20 text-white flex flex-col items-center">
      <div className="max-w-xl w-full px-4 space-y-6 text-center">
        <Skeleton className="w-20 h-20 rounded-full bg-white/10 mx-auto" />
        <Skeleton className="h-10 w-64 bg-white/10 mx-auto" />
        <Skeleton className="h-4 w-80 bg-white/10 mx-auto" />
        <Skeleton className="h-40 rounded-2xl bg-white/10" />
        <Skeleton className="h-12 rounded-xl bg-white/10" />
      </div>
    </div>
  );
}

// ─── ADMIN SKELETONS ──────────────────────────────────────────────────────────

/** Admin stat card skeleton */
export function AdminStatCardSkeleton() {
  return (
    <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
      <Skeleton className="h-3 w-24 bg-white/10" />
      <Skeleton className="h-7 w-32 bg-white/10" />
      <Skeleton className="h-4 w-20 rounded-full bg-white/10" />
    </div>
  );
}

/** Admin table skeleton */
export function AdminTableSkeleton({ rows = 7, cols = 6, title }: { rows?: number; cols?: number; title?: string }) {
  return (
    <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
      {title && (
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.01]">
          <Skeleton className="h-4 w-48 bg-white/10" />
          <Skeleton className="h-4 w-24 bg-white/10" />
        </div>
      )}
      <table className="w-full text-left text-xs">
        <thead className="bg-white/[0.02] border-b border-white/10">
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-6 py-4">
                <Skeleton className="h-3 w-16 bg-white/10" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i} className="border-b border-white/5">
              {Array.from({ length: cols }).map((_, j) => (
                <td key={j} className="px-6 py-4">
                  <Skeleton className={`h-4 bg-white/10 ${j === 0 ? "w-40" : j === cols - 1 ? "w-16 ml-auto" : "w-24"}`} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Admin dashboard skeleton */
export function AdminDashboardSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40 bg-white/10" />
          <Skeleton className="h-3 w-56 bg-white/10" />
        </div>
        <Skeleton className="h-9 w-32 rounded-xl bg-white/10" />
      </div>
      <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <AdminStatCardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-2xl bg-white/10" />
          <Skeleton className="h-72 rounded-2xl bg-white/10" />
        </div>
        <AdminTableSkeleton rows={5} cols={6} title="Recent Orders" />
      </div>
    </div>
  );
}

/** Admin orders skeleton */
export function AdminOrdersSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-32 bg-white/10" />
          <Skeleton className="h-3 w-48 bg-white/10" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-28 rounded-xl bg-white/10" />
        </div>
      </div>
      <div className="p-6 space-y-4 max-w-7xl">
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex gap-4">
          <Skeleton className="h-9 w-64 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-36 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-36 rounded-xl bg-white/10" />
        </div>
        <AdminTableSkeleton rows={7} cols={7} />
      </div>
    </div>
  );
}

/** Admin products catalogue skeleton */
export function AdminProductsSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-36 bg-white/10" />
          <Skeleton className="h-3 w-52 bg-white/10" />
        </div>
        <Skeleton className="h-9 w-36 rounded-xl bg-white/10" />
      </div>
      <div className="p-6 space-y-4 max-w-7xl">
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex gap-4">
          <Skeleton className="h-9 w-64 rounded-xl bg-white/10" />
        </div>
        <AdminTableSkeleton rows={7} cols={6} />
      </div>
    </div>
  );
}

/** Admin financials skeleton */
export function AdminFinancialsSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-56 bg-white/10" />
          <Skeleton className="h-3 w-72 bg-white/10" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-9 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-28 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-28 rounded-xl bg-white/10" />
          <Skeleton className="h-9 w-36 rounded-xl bg-white/10" />
        </div>
      </div>
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
        <Skeleton className="h-14 rounded-2xl bg-white/10" />
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <AdminStatCardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-2xl bg-white/10" />
          <Skeleton className="h-72 rounded-2xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/** Admin inventory skeleton */
export function AdminInventorySkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-32 bg-white/10" />
          <Skeleton className="h-3 w-48 bg-white/10" />
        </div>
      </div>
      <div className="p-6 space-y-4 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <AdminStatCardSkeleton key={i} />)}
        </div>
        <AdminTableSkeleton rows={7} cols={5} />
      </div>
    </div>
  );
}

/** Admin forecasting skeleton */
export function AdminForecastingSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5">
        <Skeleton className="h-5 w-48 bg-white/10" />
        <Skeleton className="h-3 w-64 bg-white/10 mt-1.5" />
      </div>
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <AdminStatCardSkeleton key={i} />)}
        </div>
        <Skeleton className="h-96 rounded-2xl bg-white/10" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-2xl bg-white/10" />
          <Skeleton className="h-64 rounded-2xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/** Admin coupons skeleton */
export function AdminCouponsSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-44 bg-white/10" />
          <Skeleton className="h-3 w-60 bg-white/10" />
        </div>
        <Skeleton className="h-9 w-36 rounded-xl bg-white/10" />
      </div>
      <div className="p-6 space-y-4 max-w-7xl">
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4">
          <Skeleton className="h-9 w-64 rounded-xl bg-white/10" />
        </div>
        <AdminTableSkeleton rows={5} cols={7} />
      </div>
    </div>
  );
}

/** Admin customers skeleton */
export function AdminCustomersSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-44 bg-white/10" />
          <Skeleton className="h-3 w-60 bg-white/10" />
        </div>
      </div>
      <div className="p-6 space-y-4 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <AdminStatCardSkeleton key={i} />)}
        </div>
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4">
          <Skeleton className="h-9 w-64 rounded-xl bg-white/10" />
        </div>
        <AdminTableSkeleton rows={5} cols={6} />
      </div>
    </div>
  );
}

/** Admin settings skeleton */
export function AdminSettingsSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <div className="border-b border-white/10 px-6 py-5">
        <Skeleton className="h-5 w-28 bg-white/10" />
        <Skeleton className="h-3 w-48 bg-white/10 mt-1.5" />
      </div>
      <div className="p-6 space-y-4 max-w-3xl">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-3">
            <Skeleton className="h-4 w-40 bg-white/10" />
            <Skeleton className="h-10 rounded-xl bg-white/10" />
          </div>
        ))}
        <Skeleton className="h-11 w-40 rounded-xl bg-white/10" />
      </div>
    </div>
  );
}
