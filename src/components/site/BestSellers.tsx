import { products } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function BestSellers() {
  const targetSlugs = ["brownleather", "crystal", "vivid", "darknight"];
  const best = targetSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is typeof products[number] => p !== undefined);
  return (
    <section id="best-sellers" className="bg-white py-16 sm:py-28 md:py-36">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:pb-8 md:flex-row md:items-end">
          <Reveal>
            <h2 className="display text-2xl sm:text-4xl lg:text-[4vw] leading-tight">
              BEST SELLERS
            </h2>
          </Reveal>
          <Reveal index={1}>
            <p className="label text-champagne">Chosen by the house</p>
          </Reveal>
        </div>

        <div className="mt-8 sm:mt-14 max-w-[1240px] mx-auto grid gap-3.5 sm:gap-5 md:gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {best.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
