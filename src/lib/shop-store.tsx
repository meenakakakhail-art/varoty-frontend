import { createContext, useCallback, useContext, useEffect, useMemo, useState, type Context, type ReactNode } from "react";
import { toast } from "sonner";
import { useProducts } from "@/hooks/useProducts";
import { type Product } from "./products";

export type CartLine = {
  slug: string;
  size: number;
  qty: number;
};

type ShopState = {
  cart: CartLine[];
  wishlist: string[];
  cartOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  justAdded: string | null;
  addToCart: (slug: string, size: number, qty?: number) => void;
  setQty: (slug: string, size: number, qty: number) => void;
  removeLine: (slug: string, size: number) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  setCartOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  setMenuOpen: (v: boolean) => void;
  getInCartQty: (slug: string) => number;
  getRemainingStock: (slug: string) => number;
  count: number;
  subtotal: number;
  lines: { line: CartLine; product: Product; price: number }[];
};

const SHOP_CONTEXT_KEY = "__varoty_shop_context__";
const ShopContext: Context<ShopState | null> =
  ((globalThis as Record<string, unknown>)[SHOP_CONTEXT_KEY] as Context<ShopState | null>) ??
  ((globalThis as Record<string, unknown>)[SHOP_CONTEXT_KEY] = createContext<ShopState | null>(null));

const priceFor = (product: Product, size: number) =>
  product.sizes.find((s) => s.ml === size)?.price ?? product.price;

export function ShopProvider({ children }: { children: ReactNode }) {
  const { products: liveProducts } = useProducts();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const getStockLimit = useCallback(
    (slug: string) => {
      const product = liveProducts.find((p) => p.slug === slug);
      if (!product) return 0;
      return product.stock != null ? Math.max(0, product.stock) : 100;
    },
    [liveProducts],
  );

  const getInCartQty = useCallback(
    (slug: string) => cart.filter((l) => l.slug === slug).reduce((sum, l) => sum + l.qty, 0),
    [cart],
  );

  const getRemainingStock = useCallback(
    (slug: string) => Math.max(0, getStockLimit(slug) - getInCartQty(slug)),
    [getStockLimit, getInCartQty],
  );

  // If admin reduces stock at runtime, clamp existing cart quantities to match available stock
  useEffect(() => {
    setCart((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const usedBySlug = new Map<string, number>();
      const next: CartLine[] = [];

      for (const line of prev) {
        const limit = getStockLimit(line.slug);
        const alreadyUsed = usedBySlug.get(line.slug) ?? 0;
        const allowed = Math.max(0, Math.min(line.qty, limit - alreadyUsed));
        if (allowed !== line.qty) changed = true;
        if (allowed > 0) {
          usedBySlug.set(line.slug, alreadyUsed + allowed);
          next.push(allowed === line.qty ? line : { ...line, qty: allowed });
        }
      }

      return changed ? next : prev;
    });
  }, [getStockLimit]);

  const addToCart = useCallback(
    (slug: string, size: number, qty = 1) => {
      const product = liveProducts.find((p) => p.slug === slug);
      const stockLimit = product?.stock != null ? Math.max(0, product.stock) : 100;

      if (stockLimit <= 0) {
        toast.error(`${product?.name ?? "This fragrance"} is currently sold out`);
        return;
      }

      const currentInCart = cart.filter((l) => l.slug === slug).reduce((sum, l) => sum + l.qty, 0);
      const availableToAdd = Math.max(0, stockLimit - currentInCart);

      if (availableToAdd <= 0) {
        toast.error(`Only ${stockLimit} bottle(s) of ${product?.name ?? "this fragrance"} available — Sold Out`);
        return;
      }

      const qtyToAdd = Math.min(qty, availableToAdd);
      if (qty > availableToAdd) {
        toast.info(`Only ${availableToAdd} more bottle(s) of ${product?.name ?? "this fragrance"} available`);
      }

      setCart((prev) => {
        const existingInCart = prev.filter((l) => l.slug === slug).reduce((sum, l) => sum + l.qty, 0);
        const cap = Math.max(0, stockLimit - existingInCart);
        const safeAdd = Math.min(qtyToAdd, cap);
        if (safeAdd <= 0) return prev;

        const idx = prev.findIndex((l) => l.slug === slug && l.size === size);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx]!, qty: next[idx]!.qty + safeAdd };
          return next;
        }
        return [...prev, { slug, size, qty: safeAdd }];
      });

      setJustAdded(slug);
      setCartOpen(true);
      window.setTimeout(() => setJustAdded(null), 1600);
    },
    [cart, liveProducts],
  );

  const setQty = useCallback(
    (slug: string, size: number, qty: number) => {
      const product = liveProducts.find((p) => p.slug === slug);
      const stockLimit = product?.stock != null ? Math.max(0, product.stock) : 100;

      setCart((prev) => {
        if (qty <= 0) {
          return prev.filter((l) => !(l.slug === slug && l.size === size));
        }
        const otherSizesQty = prev
          .filter((l) => l.slug === slug && l.size !== size)
          .reduce((sum, l) => sum + l.qty, 0);
        const maxForLine = Math.max(0, stockLimit - otherSizesQty);
        const clampedQty = Math.min(qty, maxForLine);

        if (qty > maxForLine) {
          toast.error(`Maximum available stock (${stockLimit} bottle${stockLimit === 1 ? "" : "s"}) reached`);
        }

        if (clampedQty <= 0) {
          return prev.filter((l) => !(l.slug === slug && l.size === size));
        }
        return prev.map((l) => (l.slug === slug && l.size === size ? { ...l, qty: clampedQty } : l));
      });
    },
    [liveProducts],
  );

  const removeLine = useCallback((slug: string, size: number) => {
    setCart((prev) => prev.filter((l) => !(l.slug === slug && l.size === size)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }, []);

  const lines = useMemo(
    () =>
      cart
        .map((line) => {
          const product = liveProducts.find((p) => p.slug === line.slug);
          if (!product) return null;
          return { line, product, price: priceFor(product, line.size) };
        })
        .filter(Boolean) as { line: CartLine; product: Product; price: number }[],
    [cart, liveProducts],
  );

  const value: ShopState = {
    cart,
    wishlist,
    cartOpen,
    searchOpen,
    menuOpen,
    justAdded,
    addToCart,
    setQty,
    removeLine,
    clearCart,
    toggleWishlist,
    setCartOpen,
    setSearchOpen,
    setMenuOpen,
    getInCartQty,
    getRemainingStock,
    count: cart.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.price * l.line.qty, 0),
    lines,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
