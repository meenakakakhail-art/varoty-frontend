import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { formatPrice, type Product, cardImages } from "@/lib/products";
import { useShop } from "@/lib/shop-store";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  index = 0,
  compact = false,
}: {
  product: Product;
  index?: number;
  compact?: boolean;
}) {
  const { addToCart, getRemainingStock } = useShop();
  const remainingStock = getRemainingStock(product.slug);
  const soldOut =
    (product.stock != null && product.stock <= 0) ||
    remainingStock <= 0 ||
    product.sizes.every((s) => s.soldOut);
  const displayImage = cardImages[product.slug] || product.image;

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative border border-hairline bg-black transition-colors duration-500 hover:border-champagne overflow-hidden flex flex-col justify-between"
    >
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        data-cursor="product"
        className="relative block overflow-hidden bg-black"
      >
        {/* Full-width aspect-ratio (4:5) container flush with card borders */}
        <div
          className={cn(
            "relative w-full overflow-hidden bg-black flex items-center justify-center",
            compact ? "aspect-square max-h-[290px]" : "aspect-[4/5]",
          )}
        >
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 z-10 pointer-events-none"
            style={{ background: "radial-gradient(60% 50% at 50% 60%, #926F3422, transparent 70%)" }}
          />
          <img
            src={displayImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center block transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        </div>
        {soldOut && (
          <div className="absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3.5 flex flex-col gap-2 z-20">
            <span className="scheme-3 px-2 py-0.5 text-[10px] sm:text-xs label text-muted-foreground">Sold out</span>
          </div>
        )}
      </Link>

      <div
        className={cn(
          "bg-black flex flex-col justify-between flex-1 border-t border-hairline/60",
          compact ? "p-2.5 sm:p-3.5" : "p-3 sm:p-4",
        )}
      >
        <div>
          {/* Product Name */}
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="text-xs sm:text-sm md:text-base font-semibold tracking-wider uppercase text-white hover:text-gold transition-colors block truncate"
            title={product.name}
          >
            {product.name}
          </Link>

          {/* Product Description / Fragrance Notes */}
          <p className="mt-1 text-[10px] sm:text-xs uppercase tracking-[0.12em] text-white/50 truncate">
            {product.family}
          </p>

          {/* Product Price & Size */}
          <div className="mt-1.5 sm:mt-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-0">
            <span className="text-xs sm:text-sm md:text-base text-gold font-medium">
              {formatPrice(product.price)}
            </span>
            {product.sizes && product.sizes.length > 0 && (
              <span className="text-[10px] sm:text-xs text-white/40 uppercase">
                {product.sizes[0]?.ml}ml
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-2.5 sm:mt-3.5">
          <button
            disabled={soldOut}
            onClick={() =>
              addToCart(
                product.slug,
                product.sizes.find((s) => !s.soldOut)?.ml ?? product.sizes[0]!.ml,
              )
            }
            className="w-full border border-white/20 py-2 sm:py-2.5 text-[11px] sm:text-xs font-medium tracking-wider text-white/80 transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-white disabled:cursor-not-allowed disabled:opacity-40 uppercase"
          >
            {soldOut ? "Sold Out" : "Add to Bag"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
