import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function BestSellers() {
  const { products } = useProducts();
  const best = products.filter((p) => p.bestSeller === true);

  if (best.length === 0) {
    return null;
  }

  return (
    <section id="best-sellers" className="bg-white py-8 sm:py-10">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
        <div className="flex flex-col justify-between gap-2 border-b border-hairline pb-3 sm:pb-4 md:flex-row md:items-end">
          <Reveal>
            <h2 className="display text-[clamp(1.65rem,3.2vw,3.25rem)] leading-[1.06]">
              BEST SELLERS
            </h2>
          </Reveal>
          <Reveal index={1}>
            <p className="label text-champagne">Chosen by the house</p>
          </Reveal>
        </div>

        <div className="mt-5 sm:mt-6 w-full grid gap-5 sm:gap-8 md:gap-12 lg:gap-20 xl:gap-28 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {best.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
