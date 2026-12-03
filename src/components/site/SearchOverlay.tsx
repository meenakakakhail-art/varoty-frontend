import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { formatPrice } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";

const popular = ["Oud", "Rose", "Amber", "Vanilla", "Woody"];

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useShop();
  const { products } = useProducts();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return products.filter((p) =>
      [p.name, p.family, p.description, ...p.notes.top, ...p.notes.heart, ...p.notes.base]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [q, products]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="mx-auto max-w-4xl px-4 sm:px-6 pt-10 sm:pt-20"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between">
              <span className="label text-softgold">Search fragrances</span>
              <button
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="text-white p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:text-champagne transition-colors"
              >
                <X className="h-6 w-6" strokeWidth={1.2} />
              </button>
            </div>

            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search fragrances"
              className="mt-4 sm:mt-8 w-full border-b border-white/25 bg-transparent pb-3 sm:pb-5 display text-xl sm:text-4xl text-white placeholder:text-white/30 focus:border-champagne focus:outline-none md:text-6xl"
            />

            {!q && (
              <div className="mt-6 sm:mt-10">
                <p className="label text-white/50 text-xs sm:text-sm">Popular</p>
                <div className="mt-3 sm:mt-4 flex flex-wrap gap-2 sm:gap-3">
                  {popular.map((p) => (
                    <button
                      key={p}
                      onClick={() => setQ(p)}
                      className="border border-white/25 px-3.5 py-1.5 sm:px-5 sm:py-2.5 text-xs sm:label text-white transition-colors hover:border-champagne hover:text-champagne"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 sm:mt-10 max-h-[50vh] sm:max-h-[55vh] overflow-y-auto">
              {results.map((p, i) => (
                <motion.div
                  key={p.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to="/product/$slug"
                    params={{ slug: p.slug }}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-5 border-b border-white/10 py-4 group"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="h-16 w-12 object-contain"
                    />
                    <div className="flex-1">
                      <p className="label text-white group-hover:text-champagne transition-colors">
                        {p.name}
                      </p>
                      <p className="mt-1 text-xs text-white/50">{p.family}</p>
                    </div>
                    <span className="text-sm text-softgold">{formatPrice(p.price)}</span>
                  </Link>
                </motion.div>
              ))}
              {q && results.length === 0 && (
                <p className="py-8 text-sm text-white/50">No fragrances match “{q}”.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
