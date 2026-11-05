import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "./products";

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
  count: number;
  subtotal: number;
  lines: { line: CartLine; product: Product; price: number }[];
};

const ShopContext = createContext<ShopState | null>(null);

const priceFor = (product: Product, size: number) =>
  product.sizes.find((s) => s.ml === size)?.price ?? product.price;

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const addToCart = useCallback((slug: string, size: number, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.slug === slug && l.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx]!, qty: next[idx]!.qty + qty };
        return next;
      }
      return [...prev, { slug, size, qty }];
    });
    setJustAdded(slug);
    setCartOpen(true);
    window.setTimeout(() => setJustAdded(null), 1600);
  }, []);

  const setQty = useCallback((slug: string, size: number, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.slug === slug && l.size === size))
        : prev.map((l) => (l.slug === slug && l.size === size ? { ...l, qty } : l)),
    );
  }, []);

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
          const product = products.find((p) => p.slug === line.slug);
          if (!product) return null;
          return { line, product, price: priceFor(product, line.size) };
        })
        .filter(Boolean) as { line: CartLine; product: Product; price: number }[],
    [cart],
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
