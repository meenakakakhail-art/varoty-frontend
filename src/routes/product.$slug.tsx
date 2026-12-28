import { useState, useEffect } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { formatPrice, fetchProductBySlug, getProductImageForSize } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";
import { useShop } from "@/lib/shop-store";
import { ProductCard } from "@/components/site/ProductCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

import { ProductPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const product = await fetchProductBySlug(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Fragrance not found — VAROTY" }, { name: "robots", content: "noindex" }],
      };
    }
    const p = loaderData.product;
    return {
      meta: [
        { title: `${p.name} — ${p.concentration} | VAROTY` },
        { name: "description", content: p.description.slice(0, 155) },
        { property: "og:title", content: `${p.name} — VAROTY` },
        { property: "og:description", content: p.tagline },
      ],
    };
  },
  pendingComponent: ProductPageSkeleton,
  component: ProductPage,
});

function ProductPage() {
  const { product: loaderProduct } = Route.useLoaderData();
  const { products: liveProducts } = useProducts();
  const product = liveProducts.find((p) => p.slug === loaderProduct.slug) ?? loaderProduct;
  const { addToCart, getRemainingStock } = useShop();
  const firstAvailable = product.sizes.find((s) => !s.soldOut) ?? product.sizes[0]!;
  const [size, setSize] = useState(firstAvailable.ml);
  const [qty, setQty] = useState(1);
  const selected = product.sizes.find((s) => s.ml === size) ?? firstAvailable;
  const remainingStock = getRemainingStock(product.slug);
  const isSoldOut =
    (product.stock != null && product.stock <= 0) ||
    remainingStock <= 0 ||
    Boolean(selected.soldOut);

  useEffect(() => {
    if (remainingStock > 0 && qty > remainingStock) {
      setQty(remainingStock);
    } else if (remainingStock <= 0) {
      setQty(1);
    }
  }, [remainingStock, qty]);

  return (
    <>
      <section className="bg-white pt-16 sm:pt-[74px]">
        <div className="mx-auto grid max-w-[1600px] gap-8 sm:gap-14 px-4 sm:px-5 py-8 sm:py-16 md:px-10 lg:grid-cols-2 lg:py-24 lg:items-start">
          <div className="relative flex items-start justify-center lg:sticky lg:top-24">
            <img
              src={getProductImageForSize(product, size, false)}
              alt={`${product.name} ${size}ml`}
              className="w-full max-w-[480px] max-h-[540px] h-auto object-contain object-center"
            />
          </div>

          <div className="lg:pl-8">
            <nav className="label text-muted-foreground">
              <Link to="/shop" className="hover:text-gold">
                Shop
              </Link>
              <span className="mx-2">/</span>
              <span className="text-gold">{product.name}</span>
            </nav>

            <h1 className="display mt-4 sm:mt-6 text-3xl sm:text-5xl lg:text-7xl tracking-[0.06em] sm:tracking-[0.1em]">{product.name}</h1>
            <p className="mt-3 sm:mt-4 label text-champagne">
              {product.family} · {product.concentration}
            </p>

            <p className="mt-6 sm:mt-8 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <div className="mt-6 sm:mt-10 flex items-baseline gap-4">
              <span className="display text-3xl sm:text-4xl text-gold">{formatPrice(selected!.price)}</span>
              {product.compareAt && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.compareAt)}
                </span>
              )}
            </div>

            <div className="mt-6 sm:mt-10">
              <p className="label text-muted-foreground">Size</p>
              <div className="mt-3 sm:mt-4 flex flex-wrap gap-2.5 sm:gap-3">
                {product.sizes.map((s) => (
                  <button
                    key={s.ml}
                    disabled={s.soldOut}
                    onClick={() => setSize(s.ml)}
                    className={cn(
                      "border px-4 py-2.5 sm:px-6 sm:py-3 label transition-colors duration-400",
                      s.ml === size
                        ? "border-gold bg-gold text-white"
                        : "border-hairline hover:border-champagne",
                      s.soldOut && "scheme-3 cursor-not-allowed text-muted-foreground line-through",
                    )}
                  >
                    {s.ml}ml
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex items-center justify-between sm:justify-start border border-hairline">
                <button
                  aria-label="Decrease quantity"
                  className="px-4 py-3.5 sm:py-4 hover:text-gold"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm">{qty}</span>
                <button
                  aria-label="Increase quantity"
                  disabled={isSoldOut || qty >= remainingStock}
                  className="px-4 py-3.5 sm:py-4 hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed"
                  onClick={() => setQty(Math.min(remainingStock, qty + 1))}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={isSoldOut}
                onClick={() => addToCart(product.slug, size, qty)}
                className="flex-1 bg-gold py-3.5 sm:py-4 label text-white transition-colors duration-500 hover:bg-black disabled:cursor-not-allowed disabled:opacity-40 text-center"
              >
                {isSoldOut ? "Sold Out" : "Add to Bag"}
              </motion.button>
            </div>
            {!isSoldOut && product.stock != null && remainingStock <= 10 && (
              <p className="mt-2.5 text-xs font-mono text-gold">
                Only {remainingStock} bottle{remainingStock === 1 ? "" : "s"} remaining in stock
              </p>
            )}

            <Accordion type="single" collapsible className="mt-12 border-t border-hairline">
              {[
                { title: "The Story", body: product.story },
                {
                  title: "Olfactive Notes",
                  body: `Top — ${product.notes.top.join(" · ")}\nHeart — ${product.notes.heart.join(" · ")}\nBase — ${product.notes.base.join(" · ")}`,
                },
                { title: "Ingredients", body: product.ingredients },
                { title: "How to Wear", body: product.howToWear },
                {
                  title: "Shipping & Returns",
                  body: "Complimentary express shipping worldwide. Unopened flacons may be returned within 30 days.",
                },
              ]
                .filter((item): item is { title: string; body: string } => Boolean(item.body))
                .map((item) => (
                  <AccordionItem
                    key={item.title}
                    value={item.title}
                    className="border-b border-hairline"
                  >
                    <AccordionTrigger className="label py-5 hover:no-underline hover:text-gold">
                      {item.title}
                    </AccordionTrigger>
                    <AccordionContent className="whitespace-pre-line pb-6 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </AccordionContent>
                  </AccordionItem>
                ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="bg-mist py-14 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
          <h2 className="display text-2xl sm:text-3xl tracking-[0.08em]">YOU MAY ALSO WEAR</h2>
          <div className="mt-8 sm:mt-12 max-w-[1240px] mx-auto grid gap-3.5 sm:gap-5 md:gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {liveProducts
              .filter((p) => p.slug !== product.slug)
              .slice(0, 4)
              .map((p, i) => (
                <ProductCard key={p.slug} product={p} index={i} />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
