import brownleather50 from "@/assets/50ml/brownleather50.webp";
import cowboy50 from "@/assets/50ml/cowboy50.webp";
import crystal50 from "@/assets/50ml/crystal50.webp";
import darknight50 from "@/assets/50ml/darknight50.webp";
import grace50 from "@/assets/50ml/grace50.webp";
import valentino50 from "@/assets/50ml/valentino50.webp";
import vivid50 from "@/assets/50ml/vivid50.webp";
import brownleather100 from "@/assets/100/brownleather100.webp";
import cowboy100 from "@/assets/100/cowboy100.webp";
import crystal100 from "@/assets/100/crystal100.webp";
import darknight100 from "@/assets/100/darknight100.webp";
import grace100 from "@/assets/100/grace100.webp";
import valentino100 from "@/assets/100/valentino100.webp";
import vivid100 from "@/assets/100/vivid100.webp";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type Size = { ml: number; price: number; soldOut?: boolean };

export type Product = {
  id?: string;
  slug: string;
  name: string;
  family: string;
  category: "Fragrance" | "Collection" | "Limited";
  gender: "men" | "women" | "unisex";
  concentration: string;
  tagline: string;
  description: string;
  story: string;
  ingredients?: string;
  howToWear: string;
  price: number;
  compareAt?: number;
  image: string;
  gallery?: string[];
  sizes: Size[];
  notes: { top: string[]; heart: string[]; base: string[] };
  bestSeller?: boolean;
  newArrival?: boolean;
  soldOut?: boolean;
  stock?: number;
  status?: "active" | "draft" | "archived";
};

export const localImages: Record<string, string> = {
  vivid: vivid100,
  brownleather: brownleather100,
  grace: grace100,
  crystal: crystal100,
  cowboy: cowboy100,
  darknight: darknight100,
  valentino: valentino100,
};

export const cardImages: Record<string, string> = {
  vivid: vivid100,
  brownleather: brownleather100,
  grace: grace100,
  crystal: crystal100,
  cowboy: cowboy100,
  darknight: darknight100,
  valentino: valentino100,
};

export const images50ml: Record<string, string> = {
  vivid: vivid50,
  brownleather: brownleather50,
  grace: grace50,
  crystal: crystal50,
  cowboy: cowboy50,
  darknight: darknight50,
  valentino: valentino50,
};

export const images100ml: Record<string, string> = {
  vivid: vivid100,
  brownleather: brownleather100,
  grace: grace100,
  crystal: crystal100,
  cowboy: cowboy100,
  darknight: darknight100,
  valentino: valentino100,
};

export function getProductImageForSize(product: Product, sizeMl?: number, useCardDefault = true): string {
  if (sizeMl === 50 && images50ml[product.slug]) {
    return images50ml[product.slug]!;
  }
  if (sizeMl === 100 && images100ml[product.slug]) {
    return images100ml[product.slug]!;
  }
  return useCardDefault ? (cardImages[product.slug] || product.image) : product.image;
}

export const products: Product[] = [
  {
    slug: "vivid",
    name: "VIVID",
    family: "Woody · Aromatic · Spicy",
    category: "Fragrance",
    gender: "unisex",
    concentration: "Eau de Parfum",
    tagline: "Electric freshness with a magnetic edge.",
    description:
      "Vivid makes a striking first impression with sparkling bergamot and a vibrant fusion of pepper and pink pepper. Lavender, ambroxan, and vetiver bring an aromatic sophistication to the heart, while patchouli, labdanum, star anise, and elemi create a deep and distinctive finish. Fresh yet powerful, Vivid is crafted for those who want their presence to be noticed—confident, contemporary, and effortlessly magnetic.",
    story:
      "An energetic blend of sparkling citrus, aromatic lavender, and warm spices made for confidence that commands attention.",
    howToWear:
      "Spray on the chest and wrists. The sillage opens boldly and settles into a skin close aromatic finish.",
    price: 4000,
    image: vivid100,
    sizes: [
      { ml: 50, price: 2200 },
      { ml: 100, price: 4000 },
    ],
    notes: {
      top: ["Bergamot", "Pepper", "Pink Pepper"],
      heart: ["Lavender", "Ambroxan", "Vetiver"],
      base: ["Patchouli", "Labdanum", "Star Anise", "Elemi"],
    },
  },
  {
    slug: "brownleather",
    name: "BROWN LEATHER",
    family: "Leather · Amber · Woody",
    category: "Fragrance",
    gender: "men",
    concentration: "Eau de Parfum",
    tagline: "A bold signature of leather, warmth, and refined intensity.",
    description:
      "Brown Leather is a bold and sophisticated composition where vibrant raspberry, aromatic thyme, and saffron create an intriguing opening. Rich leather and smoky incense unfold at the heart, softened by delicate jasmine. The fragrance settles into a warm, sensual base of amber, musk, and styrax, leaving a deep and memorable trail. Designed for those who appreciate confidence with character, Brown Leather brings together warmth, depth, and timeless refinement in a long-lasting Eau de Parfum.",
    story:
      "A bold journey of rich leather, warm amber, and smoky incense, crafted for those who leave a lasting impression.",
    howToWear: "Layer over an unscented balm to extend the amber trail.",
    price: 4000,
    image: brownleather100,
    sizes: [
      { ml: 50, price: 2200 },
      { ml: 100, price: 4000 },
    ],
    notes: {
      top: ["Raspberry", "Thyme", "Saffron"],
      heart: ["Leather", "Incense", "Jasmine"],
      base: ["Amber", "Musk", "Styrax"],
    },
  },
  {
    slug: "grace",
    name: "GRACE",
    family: "Citrus · Woody · Spicy",
    category: "Fragrance",
    gender: "women",
    concentration: "Eau de Parfum",
    tagline: "Fresh sophistication with a graceful edge.",
    description:
      "Grace begins with a crisp, invigorating blend of grapefruit, lemon, and mint. Its heart introduces the warmth of ginger and nutmeg, balanced by elegant jasmine and smoky incense. Cedar, sandalwood, and patchouli form a smooth woody base, giving the fragrance depth and lasting character. Fresh, refined, and effortlessly versatile, Grace is created for those who prefer understated sophistication with a distinctive signature.",
    story:
      "A graceful balance of fresh citrus, warm spices, and smooth woods, designed for timeless sophistication.",
    howToWear: "Mist into the air and walk through it for a diffuse, ambient veil.",
    price: 3700,
    image: grace100,
    sizes: [
      { ml: 50, price: 2000 },
      { ml: 100, price: 3700 },
    ],
    notes: {
      top: ["Grapefruit", "Lemon", "Mint"],
      heart: ["Ginger", "Nutmeg", "Jasmine", "Incense"],
      base: ["Cedar", "Sandalwood", "Patchouli"],
    },
  },
  {
    slug: "crystal",
    name: "CRYSTAL",
    family: "Fruity · Floral · Fresh · Woody Musk",
    category: "Limited",
    gender: "women",
    concentration: "Eau de Parfum",
    tagline: "A crystal clear expression of freshness, elegance, and effortless beauty.",
    description:
      "An extrait built on saffron and birch tar. Sharp at the opening, animalic at the base. Limited to 500 numbered flacons.",
    story:
      "Composed for the house's tenth year. Each flacon is hand-numbered and sealed with a gold thread.",
    howToWear: "One pulse only. This extrait is engineered to project.",
    price: 4000,
    image: crystal100,
    sizes: [
      { ml: 50, price: 2200 },
      { ml: 100, price: 4000 },
    ],
    notes: {
      top: ["Yuzu", "Pomegranate", "Ice Accord"],
      heart: ["Peony", "Lotus", "Magnolia"],
      base: ["Musk", "Amber", "Mahogany"],
    },
  },
  {
    slug: "cowboy",
    name: "COWBOY",
    family: "Woody · Spicy · Amber",
    category: "Collection",
    gender: "men",
    concentration: "Eau de Parfum",
    tagline: "Untamed confidence, refined by warmth.",
    description:
      "Cowboy captures a spirit of confidence and adventure with a fresh opening of bergamot and juniper. Cedarwood, black pepper, resin, and incense create a rugged, smoky heart, while amber and musk bring warmth and sensuality to the dry down. Bold yet refined, Cowboy is made for those who carry an unmistakable presence free spirited, confident, and impossible to overlook.",
    story: "A rugged yet refined fragrance inspired by freedom, adventure, and the unmistakable confidence of those who forge their own path.",
    howToWear: "Best on fabric scarves and collars hold the orris beautifully.",
    price: 3700,
    image: cowboy100,
    sizes: [
      { ml: 50, price: 2000 },
      { ml: 100, price: 3700 },
    ],
    notes: {
      top: ["Bergamot", "Juniper"],
      heart: ["Cedarwood", "Black Pepper", "Resin", "Incence"],
      base: ["Amber", "Musk"],
    },
  },
  {
    slug: "darknight",
    name: "DARK NIGHT",
    family: "Woody · Spicy · Leather",
    category: "Collection",
    gender: "men",
    concentration: "Eau de Parfum",
    tagline: "A darker expression of confidence and sophistication.",
    description:
      "Dark Night opens with a refined burst of bergamot, lemon, cardamom, and nutmeg, blending freshness with an intriguing touch of spice. Its heart of lavender, cedarwood, and vetiver creates a smooth woody character before revealing a deeper base of soft leather accord, amber wood, and patchouli. Dark, polished, and captivating, Dark Night is made for evenings when confidence speaks without saying a word.",
    story: "A mysterious composition of bright citrus, refined woods, and soft leather, created for unforgettable nights.",
    howToWear: "Wear on the nape. It blooms with body heat.",
    price: 3700,
    image: darknight100,
    sizes: [
      { ml: 50, price: 2000 },
      { ml: 100, price: 3700 },
    ],
    notes: {
      top: ["Bergamot", "Lemon", "Cardamom", "Nutmeg"],
      heart: ["Lavender", "Cedarwood", "Vetiver"],
      base: ["Soft Leather Accord", "Amber Wood", "Patchouli"],
    },
  },
  {
    slug: "valentino",
    name: "VALENTINO",
    family: "Fruity · Floral · Musky",
    category: "Fragrance",
    gender: "women",
    concentration: "Eau de Parfum",
    tagline: "Vibrant sweetness wrapped in effortless elegance.",
    description:
      "Valentino opens with an irresistible burst of passionfruit, grapefruit, pineapple, tangerine, and strawberry bright, juicy, and full of energy. A graceful floral heart of peony, vanilla orchid, jasmine, and red berries adds softness and allure, while musk and oakmoss create a smooth, sophisticated finish. Playful yet refined, Valentino is an expression of effortless charm designed to leave a beautiful and memorable impression.",
    story:
      "A vibrant celebration of exotic fruits, delicate florals, and sensual musk effortlessly elegant and irresistibly charming.",
    howToWear: "Apply to pulse points wrists, collarbone, behind the ears for a radiant, long lasting sillage.",
    price: 3700,
    image: valentino100,
    sizes: [
      { ml: 50, price: 2000 },
      { ml: 100, price: 3700 },
    ],
    notes: {
      top: ["Passionfruit", "Grapefruit", "Pineapple", "Tangerine", "Strawberry"],
      heart: ["Peony", "Vanilla Orchid", "Jasmine", "Red Berries"],
      base: ["Musk", "Oakmoss"],
    },
  },
];

export function mapDbRowToProduct(row: any): Product {
  const fallbackImage = localImages[row.slug] || vivid100;
  const image = row.image_url && row.image_url.trim() !== "" ? row.image_url : fallbackImage;
  const sizes = Array.isArray(row.sizes) && row.sizes.length > 0
    ? row.sizes
    : [{ ml: 50, price: Math.round(Number(row.price) * 0.55) }, { ml: 100, price: Number(row.price) }];

  const notes = row.notes && typeof row.notes === "object"
    ? {
      top: Array.isArray(row.notes.top) ? row.notes.top : [],
      heart: Array.isArray(row.notes.heart) ? row.notes.heart : [],
      base: Array.isArray(row.notes.base) ? row.notes.base : [],
    }
    : { top: [], heart: [], base: [] };

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    family: row.family || "Woody · Aromatic",
    category: row.category || "Fragrance",
    gender: row.gender || "unisex",
    concentration: row.concentration || "Eau de Parfum",
    tagline: row.tagline || "",
    description: row.description || "",
    story: row.story || "",
    howToWear: row.how_to_wear || "Apply to pulse points.",
    price: Number(row.price) || 0,
    image,
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    sizes,
    notes,
    bestSeller: Boolean(row.best_seller),
    newArrival: Boolean(row.new_arrival),
    soldOut: Boolean(row.sold_out),
    stock: row.stock != null ? Number(row.stock) : 100,
    status: (row.status as any) || "active",
    ...(row.compare_at ? { compareAt: Number(row.compare_at) } : {}),
    ...(row.ingredients ? { ingredients: row.ingredients } : {}),
  };
}

export async function fetchAllActiveProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return products;
  }
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return products;
    }
    return data.map(mapDbRowToProduct);
  } catch (err) {
    console.warn("Could not fetch products from DB, using fallback:", err);
    return products;
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | undefined> {
  if (!isSupabaseConfigured()) {
    return products.find((p) => p.slug === slug);
  }
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) {
      return products.find((p) => p.slug === slug);
    }
    return mapDbRowToProduct(data);
  } catch (err) {
    return products.find((p) => p.slug === slug);
  }
}

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export type ProductSyncPatch = {
  id?: string | undefined;
  slug?: string | undefined;
  stock?: number | undefined;
  sold_out?: boolean | undefined;
  best_seller?: boolean | undefined;
  new_arrival?: boolean | undefined;
  price?: number | undefined;
  image_url?: string | null | undefined;
  deleted?: boolean | undefined;
};

export function notifyProductsUpdated(patch?: ProductSyncPatch) {
  if (typeof window === "undefined") return;
  const message = { type: "updated", ts: Date.now(), ...(patch ? { patch } : {}) };
  window.dispatchEvent(new CustomEvent("varoty:products-updated", { detail: patch }));
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const ch = new BroadcastChannel("varoty-products");
      ch.postMessage(message);
      ch.close();
    } catch {
      // Ignore BroadcastChannel errors
    }
  }
}

export const families: string[] = Array.from(
  new Set(products.map((p) => p.family.split(" · ")[0])),
).filter((f): f is string => Boolean(f));

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
