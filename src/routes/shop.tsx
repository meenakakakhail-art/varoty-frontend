import { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";

import { ShopPageSkeleton } from "@/components/shared/Skeleton";

type ShopSearch = {
  filter?: string | undefined;
};

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    filter: typeof search["filter"] === "string" ? search["filter"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Fragrances — VAROTY" },
      { name: "description", content: "Explore the full collection of VAROTY luxury perfumes, extreats and limited editions." },
    ],
  }),
  pendingComponent: ShopPageSkeleton,
  component: ShopPage,
});

function ShopPage() {
  const { products: productList } = useProducts();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [filter, setFilter] = useState<string>(search.filter || "all");

  useEffect(() => {
    if (search.filter) {
      setFilter(search.filter);
    }
  }, [search.filter]);

  const newArrivals = productList.filter((p) => p.newArrival === true);
  const hasNewArrivals = newArrivals.length > 0;

  // If admin unmarks all new arrivals while user is viewing new-arrivals, return to "all"
  useEffect(() => {
    if (filter === "new-arrivals" && !hasNewArrivals) {
      setFilter("all");
    }
  }, [filter, hasNewArrivals]);

  const categories = [
    "all",
    ...(hasNewArrivals ? ["new-arrivals"] : []),
    "Men",
    "Women",
    "Unisex",
  ];

  const handleFilterChange = (cat: string) => {
    setFilter(cat);
    navigate({
      search: cat === "all" ? {} : { filter: cat },
      replace: true,
    });
  };

  const filtered = productList.filter((p) => {
    if (filter === "all") return true;
    if (filter === "new-arrivals") return p.newArrival === true;
    return p.gender?.toLowerCase() === filter.toLowerCase();
  });

  const isNewArrivalsView = filter === "new-arrivals" && hasNewArrivals;

  return (
    <div className="min-h-screen bg-black pt-24 pb-16 sm:pt-32 sm:pb-24 text-white grain">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <Reveal>
          <div className="max-w-2xl">
            <p className="label text-champagne">
              {isNewArrivalsView ? "Just Unveiled" : "Catalogue"}
            </p>
            <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">
              {isNewArrivalsView ? "New Arrivals" : "All Fragrances"}
            </h1>
            <p className="mt-3 sm:mt-4 text-white/60 leading-relaxed text-sm md:text-base">
              {isNewArrivalsView
                ? "The latest compositions released from the VAROTY atelier, available in limited first-batch flacons."
                : "Hand-poured flacons composed with rare absolutes, aged macerations, and signature accords."}
            </p>
          </div>
        </Reveal>

        {/* Filter Bar */}
        <div className="mt-8 sm:mt-12 flex flex-wrap gap-2 sm:gap-3 border-b border-white/10 pb-5 sm:pb-6">
          {categories.map((cat) => {
            const isNewArrivalTab = cat === "new-arrivals";
            const label = isNewArrivalTab ? `New Arrivals (${newArrivals.length})` : cat;
            return (
              <button
                key={cat}
                onClick={() => handleFilterChange(cat)}
                className={`px-4 sm:px-5 py-2 text-xs uppercase tracking-widest transition-all duration-300 rounded-full border ${
                  filter === cat
                    ? "border-champagne bg-champagne/10 text-champagne font-semibold"
                    : isNewArrivalTab
                      ? "border-champagne/40 text-champagne/80 hover:border-champagne hover:text-champagne"
                      : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <div className="mt-8 sm:mt-12 max-w-[1240px] mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
