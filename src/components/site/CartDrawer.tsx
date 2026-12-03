import { AnimatePresence, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, Check } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { formatPrice } from "@/lib/products";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, subtotal, setQty, removeLine, justAdded, getRemainingStock } = useShop();

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            className="fixed right-0 top-0 z-[71] flex h-full w-full max-w-[440px] flex-col bg-white"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b px-6 py-5">
              <span className="label">Shopping Bag</span>
              <button
                aria-label="Close bag"
                onClick={() => setCartOpen(false)}
                className="p-2 -mr-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:text-gold transition-colors"
              >
                <X className="h-5 w-5" strokeWidth={1.2} />
              </button>
            </div>

            <AnimatePresence>
              {justAdded && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 bg-gold/10 px-6 py-3 label text-gold"
                >
                  <Check className="h-3.5 w-3.5" /> Added to your bag
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto px-6">
              {lines.length === 0 && (
                <p className="mt-16 text-center text-sm text-muted-foreground">
                  Your bag is empty.
                </p>
              )}
              {lines.map(({ line, product, price }) => (
                <motion.div
                  key={`${line.slug}-${line.size}`}
                  layout
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="flex gap-4 border-b py-6"
                >
                  <Link
                    to="/product/$slug"
                    params={{ slug: product.slug }}
                    onClick={() => setCartOpen(false)}
                    className="block h-28 w-20 shrink-0 bg-mist"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="flex-1">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="label">{product.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {product.concentration} · {line.size}ml
                        </p>
                      </div>
                      <p className="text-sm">{formatPrice(price * line.qty)}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center border">
                        <button
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1.5 hover:text-gold"
                          onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs">{line.qty}</span>
                        <button
                          aria-label="Increase quantity"
                          disabled={getRemainingStock(product.slug) <= 0}
                          className="px-2.5 py-1.5 hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed"
                          onClick={() => setQty(line.slug, line.size, line.qty + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        className="label text-muted-foreground hover:text-gold"
                        onClick={() => removeLine(line.slug, line.size)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="border-t px-6 py-6">
              <div className="flex items-center justify-between">
                <span className="label">Subtotal</span>
                <span className="display text-2xl">{formatPrice(subtotal)}</span>
              </div>
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className="mt-5 block bg-gold py-4 text-center label text-white transition-colors hover:bg-black"
              >
                Checkout
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
