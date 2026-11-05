import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { BespokeOrderForm } from "@/components/site/BespokeOrderForm";
import { WishlistPageSkeleton } from "@/components/shared/Skeleton";
import { useShop } from "@/lib/shop-store";
import { products, formatPrice, type Product, cardImages } from "@/lib/products";
import { generateWhatsAppUrl, STORE_OWNER_WHATSAPP, STORE_OWNER_DISPLAY_PHONE } from "@/lib/whatsapp-service";
import { Heart, Sparkles, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Custom Fragrance — VAROTY" },
      { name: "description", content: "Manage your luxury perfume wishlist and submit bespoke fragrance requests with VAROTY Atelier." },
    ],
  }),
  pendingComponent: WishlistPageSkeleton,
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const savedProducts = products.filter((p) => wishlist.includes(p.slug));

  // Wishlist Request Modal / Form State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [variant, setVariant] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleOpenRequest = (prod: Product) => {
    setSelectedProduct(prod);
    setVariant(`${prod.sizes[0]?.ml || 50}ml`);
    setRequestSuccess(false);
    setErrorMessage("");
  };

  const handleWishlistRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !name.trim()) return;

    setSubmitting(true);
    setErrorMessage("");

    try {
      const wishlistMsg = `👑 *VAROTY WISHLIST CONCIERGE INQUIRY*\n` +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `👤 *Client:* ${name.trim()}\n` +
        (phone.trim() ? `📞 *Phone:* ${phone.trim()}\n` : "") +
        (email.trim() ? `✉️ *Email:* ${email.trim()}\n` : "") +
        `🧴 *Requested Fragrance:* ${selectedProduct.name} (${variant || "Default Size"})\n` +
        `💰 *Retail Price:* PKR ${selectedProduct.price.toLocaleString("en-PK")}\n` +
        (notes.trim() ? `📝 *Client Note:* ${notes.trim()}\n` : "") +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ *Action:* Please follow up with client regarding their bespoke / wishlist request.`;

      const waUrl = generateWhatsAppUrl(STORE_OWNER_WHATSAPP, wishlistMsg);
      if (typeof window !== "undefined") {
        try {
          window.open(waUrl, "_blank", "noopener,noreferrer");
        } catch {
          // ignore popup blocker
        }
      }
      setRequestSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 text-white grain">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12">
        <Reveal>
          <div className="max-w-2xl">
            <p className="label text-champagne">Custom Atelier & Saved Curations</p>
            <h1 className="display mt-4 text-3xl sm:text-5xl lg:text-6xl text-white">Custom Fragrance</h1>
            <p className="mt-4 text-white/60 leading-relaxed text-sm md:text-base">
              Manage your curated fragrance collection or design a one-of-a-kind bespoke fragrance formula.
            </p>
          </div>
        </Reveal>

        {/* Section 1: Saved Wishlist Items */}
        {savedProducts.length > 0 && (
          <div className="mt-16 mb-20">
            <h2 className="text-2xl font-light tracking-wide text-white mb-8 border-b border-hairline pb-4 flex items-center gap-3">
              <Heart className="w-5 h-5 text-champagne fill-champagne" />
              Saved Fragrances ({savedProducts.length})
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 max-w-[1240px]">
              {savedProducts.map((product) => (
                <div
                  key={product.slug}
                  className="border border-hairline bg-black p-3.5 sm:p-5 flex flex-col justify-between hover:border-champagne transition-colors"
                >
                  <div>
                    <div className="relative w-full aspect-[4/5] overflow-hidden bg-black mb-3 sm:mb-4 flex items-center justify-center">
                      <img
                        src={cardImages[product.slug] || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>
                    <div className="mt-1">
                      <Link to="/product/$slug" params={{ slug: product.slug }} className="text-xs sm:text-sm md:text-base font-semibold tracking-wider uppercase text-white hover:text-champagne transition-colors block truncate" title={product.name}>
                        {product.name}
                      </Link>
                      <p className="mt-1 text-[10px] sm:text-xs uppercase tracking-[0.12em] text-white/50 truncate">{product.family}</p>
                      <div className="mt-1.5 sm:mt-2 flex items-baseline justify-between">
                        <span className="text-xs sm:text-sm md:text-base text-champagne font-semibold">{formatPrice(product.price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 sm:mt-6 flex flex-col gap-2">
                    <button
                      onClick={() => addToCart(product.slug, product.sizes[0]?.ml || 50)}
                      className="w-full bg-champagne text-black py-2 sm:py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-gold transition-colors"
                    >
                      Add to Bag
                    </button>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => handleOpenRequest(product)}
                        className="flex-1 border border-white/20 py-2 sm:py-2 text-xs uppercase tracking-wider text-white/80 hover:border-champagne hover:text-champagne transition-colors text-center"
                      >
                        Request
                      </button>
                      <button
                        onClick={() => toggleWishlist(product.slug)}
                        className="px-2.5 py-2 sm:py-2 border border-white/20 text-xs text-white/40 hover:text-red-400 hover:border-red-400 transition-colors text-center"
                        title="Remove from Wishlist"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wishlist Request Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-[#0c0c0c] border border-champagne/40 max-w-lg w-full p-5 sm:p-8 rounded-xl shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setSelectedProduct(null)}
                aria-label="Close modal"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-10 h-10 flex items-center justify-center text-white/40 hover:text-white text-xl"
              >
                ✕
              </button>

              {requestSuccess ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-16 h-16 text-champagne mx-auto mb-4" />
                  <h3 className="text-2xl font-light text-white mb-2">Custom Fragrance Request Sent</h3>
                  <p className="text-sm text-white/60 mb-6">
                    Thank you! Your request for <strong>{selectedProduct.name}</strong> has been received. A confirmation email has been sent to <strong>{email}</strong>.
                  </p>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="bg-champagne text-black px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-gold transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleWishlistRequestSubmit} className="space-y-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-champagne">Custom Fragrance Request</span>
                    <h3 className="text-xl font-light text-white">{selectedProduct.name}</h3>
                  </div>

                  {errorMessage && (
                    <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-200 text-xs rounded">
                      {errorMessage}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="w-full bg-black border border-white/20 px-4 py-2.5 text-sm text-white focus:border-champagne outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-1">Your Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. alexander@example.com"
                      className="w-full bg-black border border-white/20 px-4 py-2.5 text-sm text-white focus:border-champagne outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full bg-black border border-white/20 px-4 py-2.5 text-sm text-white focus:border-champagne outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-1">Preferred Size / Variant</label>
                    <select
                      value={variant}
                      onChange={(e) => setVariant(e.target.value)}
                      className="w-full bg-black border border-white/20 px-4 py-2.5 text-sm text-white focus:border-champagne outline-none"
                    >
                      {selectedProduct.sizes.map((s) => (
                        <option key={s.ml} value={`${s.ml}ml`}>
                          {s.ml}ml — {formatPrice(s.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-1">Special Notes / Inquiries</label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any specific preferences or custom requests..."
                      className="w-full bg-black border border-white/20 px-4 py-2.5 text-sm text-white focus:border-champagne outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-champagne text-black py-3 text-xs font-semibold uppercase tracking-widest hover:bg-gold transition-colors flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        Submit Custom Fragrance Request <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Section 2: Custom Bespoke Fragrance Formulation Section */}
        <BespokeOrderForm />
      </div>
    </div>
  );
}
