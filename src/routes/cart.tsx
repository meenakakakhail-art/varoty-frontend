import { createFileRoute, Link } from "@tanstack/react-router";
import { useShop } from "@/lib/shop-store";
import { formatPrice } from "@/lib/products";
import { Reveal } from "@/components/site/Reveal";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Truck } from "lucide-react";

import { CartPageSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Shopping Bag — VAROTY" },
      { name: "description", content: "Review items in your VAROTY shopping bag and proceed to checkout." },
    ],
  }),
  pendingComponent: CartPageSkeleton,
  component: CartPage,
});

function CartPage() {
  const { lines, subtotal, setQty, removeLine } = useShop();

  return (
    <div className="min-h-screen bg-black pt-24 pb-16 sm:pt-32 sm:pb-24 text-white grain">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-12">
        <Reveal>
          <div className="max-w-2xl">
            <p className="label text-champagne">Shopping Bag</p>
            <h1 className="display mt-3 sm:mt-4 text-3xl sm:text-6xl text-white">Your Cart</h1>
          </div>
        </Reveal>

        {lines.length === 0 ? (
          <div className="mt-12 sm:mt-20 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-8 sm:p-16 text-center backdrop-blur-xl">
            <ShoppingBag className="h-14 w-14 sm:h-16 sm:w-16 text-champagne/40" strokeWidth={1} />
            <h3 className="display mt-6 text-xl sm:text-2xl text-white">Your Cart is Empty</h3>
            <p className="mt-3 max-w-md text-xs sm:text-sm text-white/50">
              Discover our signature fragrances and add your selected flacons to your cart.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                to="/shop"
                className="rounded-full bg-champagne px-8 py-3 text-xs uppercase tracking-widest text-black font-semibold hover:bg-champagne/90 transition-all"
              >
                Explore All Fragrances
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 sm:mt-12 grid gap-8 sm:gap-12 lg:grid-cols-3">
            {/* Items List */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {lines.map(({ line, product, price }) => (
                <div
                  key={`${line.slug}-${line.size}`}
                  className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 backdrop-blur-xl"
                >
                  <Link to="/product/$slug" params={{ slug: product.slug }} className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 bg-white/5 rounded-xl p-2 flex items-center justify-center">
                    <img src={product.image} alt={product.name} className="h-full object-contain" />
                  </Link>

                  <div className="flex-1 text-center sm:text-left">
                    <Link to="/product/$slug" params={{ slug: product.slug }} className="display text-lg sm:text-xl text-white hover:text-champagne transition-colors">
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-white/50">{product.concentration} · {line.size}ml</p>
                    <p className="mt-2 font-medium text-champagne">{formatPrice(price)}</p>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-4 sm:gap-6 border-t border-white/5 sm:border-0 pt-3 sm:pt-0">
                    {/* Qty controls */}
                    <div className="flex items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
                      <button
                        onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                        className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-white/60 hover:text-white touch-manipulation"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{line.qty}</span>
                      <button
                        onClick={() => setQty(line.slug, line.size, line.qty + 1)}
                        className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-white/60 hover:text-white touch-manipulation"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeLine(line.slug, line.size)}
                      className="text-white/40 hover:text-red-400 transition-colors p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center touch-manipulation"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="h-fit rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-8 backdrop-blur-xl space-y-6">
              <h3 className="display text-xl text-white border-b border-white/10 pb-4">Order Summary</h3>

              <div className="space-y-3 text-sm text-white/70">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white font-medium">{formatPrice(subtotal)}</span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 flex justify-between items-baseline">
                <span className="display text-lg text-white">Estimated Total</span>
                <span className="display text-2xl text-champagne">{formatPrice(subtotal)}</span>
              </div>

              <Link
                to="/checkout"
                className="w-full rounded-xl bg-champagne py-4 text-xs font-semibold uppercase tracking-widest text-black transition-all hover:bg-champagne/90 flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="space-y-3 pt-2 text-xs text-white/50">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-champagne shrink-0" />
                  <span>Dispatched within 24 Hours from Karachi</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
