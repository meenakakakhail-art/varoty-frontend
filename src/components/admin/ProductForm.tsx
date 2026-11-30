import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { ImageUploader } from "./ImageUploader";
import { 
  Sparkles, 
  Save, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Sliders, 
  Layers, 
  Tag as TagIcon,
  HelpCircle,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/products";
import { createAdminProduct, updateAdminProduct, type ProductFormInput } from "@/lib/admin.functions";

interface ProductFormProps {
  initialData?: any;
  isEditing?: boolean;
}

export function ProductForm({ initialData, isEditing = false }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [family, setFamily] = useState(initialData?.family || "Woody · Aromatic · Spicy");
  const [category, setCategory] = useState<"Fragrance" | "Collection" | "Limited">(
    initialData?.category || "Fragrance"
  );
  const [gender, setGender] = useState<"men" | "women" | "unisex">(
    initialData?.gender || "unisex"
  );
  const [concentration, setConcentration] = useState(initialData?.concentration || "Eau de Parfum");
  const [tagline, setTagline] = useState(initialData?.tagline || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [story, setStory] = useState(initialData?.story || "");
  const [howToWear, setHowToWear] = useState(
    initialData?.how_to_wear || initialData?.howToWear || "Spray on chest, neck, and pulse points."
  );
  const [ingredients, setIngredients] = useState(initialData?.ingredients || "Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Linalool.");
  const [price, setPrice] = useState<number>(Number(initialData?.price) || 4000);
  const [compareAt, setCompareAt] = useState<number | undefined>(
    initialData?.compare_at ? Number(initialData?.compare_at) : undefined
  );
  const [costPrice, setCostPrice] = useState<number | undefined>(
    initialData?.cost_price != null ? Number(initialData.cost_price) : undefined
  );
  const [stock, setStock] = useState<number>(initialData?.stock != null ? Number(initialData?.stock) : 100);
  const [status, setStatus] = useState<"active" | "draft" | "archived">(
    initialData?.status || "active"
  );
  const [bestSeller, setBestSeller] = useState<boolean>(Boolean(initialData?.best_seller ?? initialData?.bestSeller));
  const [newArrival, setNewArrival] = useState<boolean>(Boolean(initialData?.new_arrival ?? initialData?.newArrival));
  const [soldOut, setSoldOut] = useState<boolean>(Boolean(initialData?.sold_out ?? initialData?.soldOut));
  
  // Image State
  const [imageUrl, setImageUrl] = useState<string>(
    initialData?.image_url || initialData?.image || ""
  );

  // Fragrance Notes State
  const initialNotes = initialData?.notes || { top: [], heart: [], base: [] };
  const [topNotesInput, setTopNotesInput] = useState<string>(
    Array.isArray(initialNotes.top) ? initialNotes.top.join(", ") : ""
  );
  const [heartNotesInput, setHeartNotesInput] = useState<string>(
    Array.isArray(initialNotes.heart) ? initialNotes.heart.join(", ") : ""
  );
  const [baseNotesInput, setBaseNotesInput] = useState<string>(
    Array.isArray(initialNotes.base) ? initialNotes.base.join(", ") : ""
  );

  // Sizes State
  const defaultSizes = [
    { ml: 50, price: Math.round(price * 0.55), soldOut: false },
    { ml: 100, price: price, soldOut: false },
  ];
  const [sizes, setSizes] = useState<{ ml: number; price: number; soldOut?: boolean }[]>(
    Array.isArray(initialData?.sizes) && initialData.sizes.length > 0
      ? initialData.sizes
      : defaultSizes
  );

  // Auto-generate slug from name if not manually modified
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing && (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, ""))) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]/g, ""));
    }
  };

  const handleAddSize = () => {
    setSizes([...sizes, { ml: 50, price: 2000, soldOut: false }]);
  };

  const handleRemoveSize = (index: number) => {
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleSizeChange = (index: number, field: "ml" | "price" | "soldOut", value: any) => {
    const updated = [...sizes];
    const current = updated[index];
    if (current) {
      updated[index] = {
        ml: field === "ml" ? Number(value) : current.ml,
        price: field === "price" ? Number(value) : current.price,
        ...(field === "soldOut" ? { soldOut: Boolean(value) } : current.soldOut !== undefined ? { soldOut: current.soldOut } : {}),
      };
      setSizes(updated);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a product name");
      return;
    }
    if (!slug.trim()) {
      toast.error("Please enter a valid slug");
      return;
    }

    setLoading(true);

    try {
      const top = topNotesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const heart = heartNotesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const base = baseNotesInput.split(",").map((s) => s.trim()).filter(Boolean);

      const payload: ProductFormInput = {
        id: initialData?.id,
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        family: family.trim(),
        category,
        gender,
        concentration: concentration.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        story: story.trim(),
        ingredients: ingredients.trim(),
        how_to_wear: howToWear.trim(),
        price: Number(price),
        compare_at: compareAt ? Number(compareAt) : null,
        cost_price: costPrice != null && !isNaN(Number(costPrice)) ? Number(costPrice) : null,
        stock: Number(stock),
        status,
        best_seller: bestSeller,
        new_arrival: newArrival,
        sold_out: soldOut,
        image_url: imageUrl || null,
        gallery: [],
        sizes,
        notes: { top, heart, base },
      };

      if (isEditing && initialData?.id) {
        await updateAdminProduct({ data: payload });
        toast.success(`Product "${name}" updated successfully`);
      } else {
        await createAdminProduct({ data: payload });
        toast.success(`Product "${name}" created successfully`);
      }

      router.navigate({ to: "/234admin234/products" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-20 z-20 py-4 bg-[#0a0a0c]/90 backdrop-blur-md border-b border-white/10">
        <button
          type="button"
          onClick={() => router.navigate({ to: "/234admin234/products" })}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.navigate({ to: "/234admin234/products" })}
            className="px-4 py-2.5 rounded-xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase hover:opacity-90 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.2)] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEditing ? "Update Product" : "Publish Product"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (Main Details) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card: Basic Information */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
              <Sliders className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono">
                Basic Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIVID, BROWN LEATHER"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. vivid, brownleather"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                placeholder="e.g. Electric freshness with a magnetic edge."
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-[#1c1c21] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="Fragrance">Fragrance</option>
                  <option value="Collection">Collection</option>
                  <option value="Limited">Limited</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full bg-[#1c1c21] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="unisex">Unisex</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">Concentration</label>
                <input
                  type="text"
                  placeholder="Eau de Parfum"
                  value={concentration}
                  onChange={(e) => setConcentration(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Olfactory Family
              </label>
              <input
                type="text"
                placeholder="e.g. Woody · Aromatic · Spicy"
                value={family}
                onChange={(e) => setFamily(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Card: Media / Visuals */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono">
                Product Image & Visuals
              </h3>
            </div>

            <ImageUploader
              value={imageUrl}
              onChange={setImageUrl}
              label="Primary Bottle Image"
            />
          </div>

          {/* Card: Fragrance Pyramid Notes */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
              <Layers className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono">
                Fragrance Pyramid (Notes)
              </h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Top Notes (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bergamot, Pepper, Pink Pepper"
                  value={topNotesInput}
                  onChange={(e) => setTopNotesInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Heart Notes (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lavender, Ambroxan, Vetiver"
                  value={heartNotesInput}
                  onChange={(e) => setHeartNotesInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Base Notes (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Patchouli, Labdanum, Star Anise, Elemi"
                  value={baseNotesInput}
                  onChange={(e) => setBaseNotesInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>
          </div>

          {/* Card: Sizes & Volume Pricing */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <TagIcon className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono">
                  Bottle Sizes & Pricing
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddSize}
                className="text-xs text-[#D4AF37] hover:text-[#e4c04f] flex items-center gap-1 font-mono uppercase"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Size</span>
              </button>
            </div>

            <div className="space-y-3">
              {sizes.map((s, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
                  <div className="w-24">
                    <label className="text-[10px] font-mono uppercase text-white/40 block mb-1">Volume (ml)</label>
                    <input
                      type="number"
                      value={s.ml}
                      onChange={(e) => handleSizeChange(idx, "ml", Number(e.target.value))}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-mono uppercase text-white/40 block mb-1">Price (PKR)</label>
                    <input
                      type="number"
                      value={s.price}
                      onChange={(e) => handleSizeChange(idx, "price", Number(e.target.value))}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                  </div>
                  <div className="pt-4">
                    <label className="flex items-center gap-1.5 text-xs text-white/60 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(s.soldOut)}
                        onChange={(e) => handleSizeChange(idx, "soldOut", e.target.checked)}
                        className="rounded border-white/20 bg-black/40 text-[#D4AF37] focus:ring-0"
                      />
                      <span>Out of stock</span>
                    </label>
                  </div>
                  {sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSize(idx)}
                      className="p-2 text-white/40 hover:text-rose-400 mt-4 rounded-lg hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card: Detailed Story & Wear Instructions */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5">
            <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono border-b border-white/10 pb-4">
              Story & Formulations
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Full Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Detailed fragrance overview..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase text-white/70">
                  Brand Story / Composition Tale
                </label>
                <textarea
                  rows={3}
                  placeholder="The inspiration behind this perfume..."
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-white/70">
                    How To Wear / Application Ritual
                  </label>
                  <textarea
                    rows={2}
                    value={howToWear}
                    onChange={(e) => setHowToWear(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-white/70">
                    Ingredients List
                  </label>
                  <textarea
                    rows={2}
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Inventory, Status & Badges) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: Publishing Status */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-white/50 border-b border-white/10 pb-3">
              Catalog Status
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">Visibility</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#1c1c21] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="active">Active (Visible in Store)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="pt-2 space-y-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/[0.07] transition-colors">
                <span className="text-xs font-medium text-white">Best Seller</span>
                <input
                  type="checkbox"
                  checked={bestSeller}
                  onChange={(e) => setBestSeller(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-black text-[#D4AF37] focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/[0.07] transition-colors">
                <span className="text-xs font-medium text-white">New Arrival</span>
                <input
                  type="checkbox"
                  checked={newArrival}
                  onChange={(e) => setNewArrival(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-black text-[#D4AF37] focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/[0.07] transition-colors">
                <span className="text-xs font-medium text-rose-400">Mark as Sold Out</span>
                <input
                  type="checkbox"
                  checked={soldOut}
                  onChange={(e) => setSoldOut(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-black text-rose-500 focus:ring-0"
                />
              </label>
            </div>
          </div>

          {/* Card: Pricing & Stock Inventory */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-white/50 border-b border-white/10 pb-3">
              Base Price & Stock
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">Base Price (PKR) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-[#D4AF37]">PKR</span>
                <input
                  type="number"
                  required
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-14 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">Compare At Price (PKR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-white/40">PKR</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional original price"
                  value={compareAt || ""}
                  onChange={(e) => setCompareAt(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-14 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">Available Stock Units</label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
              {stock < 15 && (
                <p className="text-[11px] text-amber-400 flex items-center gap-1 mt-1">
                  <HelpCircle className="w-3 h-3" />
                  <span>Low inventory warning trigger</span>
                </p>
              )}
            </div>
          </div>

          {/* Card: Cost & Per-Unit Profitability */}
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#D4AF37] border-b border-white/10 pb-3 flex items-center justify-between">
              <span>Cost & Per-Unit Profitability</span>
              <span className="text-[10px] text-white/40">Phase 3 COGS</span>
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-white/70">
                Product Cost Price (PKR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-rose-400">PKR</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="e.g. 2000 (unit manufacturing cost)"
                  value={costPrice != null ? costPrice : ""}
                  onChange={(e) => setCostPrice(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-14 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <p className="text-[11px] text-white/40">Direct cost incurred by VAROTY to manufacture/acquire 1 unit.</p>
            </div>

            {/* Estimated Per-Unit Profitability Preview */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2 font-mono text-xs">
              <span className="text-[10px] uppercase text-white/40 block border-b border-white/5 pb-1">
                Estimated Per-Unit Profitability
              </span>

              {costPrice != null && !isNaN(Number(costPrice)) ? (
                <>
                  {(() => {
                    const selP = Number(price) || 0;
                    const cstP = Number(costPrice);
                    const prof = selP - cstP;
                    const marg = selP > 0 ? (prof / selP) * 100 : 0;
                    const isLoss = prof < 0;

                    return (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between">
                          <span className="text-white/60">Selling Price:</span>
                          <span className="text-white font-semibold">{formatPrice(selP)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Cost Price:</span>
                          <span className="text-rose-400 font-semibold">{formatPrice(cstP)}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-1.5">
                          <span className="text-white/80">{isLoss ? "Expected Loss:" : "Expected Gross Profit:"}</span>
                          <span className={isLoss ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                            {formatPrice(prof)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Expected Margin:</span>
                          <span className={isLoss ? "text-rose-400 font-bold" : "text-[#D4AF37] font-bold"}>
                            {marg.toFixed(1)}%
                          </span>
                        </div>

                        {cstP > selP && (
                          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] mt-2 font-sans">
                            ⚠️ Cost price is higher than selling price. This product may currently have a negative gross margin.
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="py-2 text-center text-white/40 text-[11px] font-sans">
                  Cost data unavailable. Enter a cost price above to estimate per-unit gross margin.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
