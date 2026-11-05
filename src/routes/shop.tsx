import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { products as initialProducts, fetchAllActiveProducts, type Product } from "@/lib/products";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";

import { ShopPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/shop")({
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
  const [productList, setProductList] = useState<Product[]>(initialProducts);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    async function loadDynamic() {
      const dbProducts = await fetchAllActiveProducts();
      if (dbProducts && dbProducts.length > 0) {
        setProductList(dbProducts);
      }
    }
    loadDynamic();
  }, []);

  const categories = ["all", "Men", "Women", "Unisex"];

  const filtered = productList.filter((p) => {
    if (filter === "all") return true;
    return p.gender?.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-black pt-24 pb-16 sm:pt-32 sm:pb-24 text-white grain">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <Reveal>
          <div className="max-w-2xl">
            <p className="label text-champagne">Catalogue</p>
            <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">All Fragrances</h1>
            <p className="mt-3 sm:mt-4 text-white/60 leading-relaxed text-sm md:text-base">
              Hand-poured flacons composed with rare absolutes, aged macerations, and signature accords.
            </p>
          </div>
        </Reveal>

        {/* Filter Bar */}
        <div className="mt-8 sm:mt-12 flex flex-wrap gap-2 sm:gap-3 border-b border-white/10 pb-5 sm:pb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 sm:px-5 py-2 text-xs uppercase tracking-widest transition-all duration-300 rounded-full border ${
                filter === cat
                  ? "border-champagne bg-champagne/10 text-champagne font-semibold"
                  : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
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
