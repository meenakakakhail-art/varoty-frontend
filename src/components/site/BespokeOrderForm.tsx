import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Check,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  Droplet,
  Flame,
  Wind,
  ShieldCheck,
  Truck,
  Loader2,
  ChevronRight,
  Package,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { generateWhatsAppUrl, STORE_OWNER_WHATSAPP, STORE_OWNER_DISPLAY_PHONE } from "@/lib/whatsapp-service";
import { formatPrice } from "@/lib/products";

// Options from requirements:
const TARGET_AUDIENCE = [
  { value: "", label: "Select Who This Fragrance Is For *" },
  { value: "Men", label: "Men" },
  { value: "Women", label: "Women" },
  { value: "Unisex", label: "Unisex" },
];

const SCENT_TYPES = [
  { value: "", label: "Select Scent Type You Usually Like *" },
  { value: "Fresh & Clean", label: "Fresh & Clean" },
  { value: "Sweet", label: "Sweet" },
  { value: "Woody", label: "Woody" },
  { value: "Spicy", label: "Spicy" },
  { value: "Floral", label: "Floral" },
  { value: "Fruity", label: "Fruity" },
  { value: "Dark & Mysterious", label: "Dark & Mysterious" },
  { value: "Oud & Arabic", label: "Oud & Arabic" },
  { value: "Powdery", label: "Powdery" },
  { value: "Aquatic", label: "Aquatic" },
];

const TOP_NOTES = [
  "Bergamot",
  "Lemon",
  "Orange",
  "Apple",
  "Pineapple",
  "Grapefruit",
  "Lavender",
  "Mint",
  "Saffron",
];

const HEART_NOTES = [
  "Rose",
  "Jasmine",
  "Iris",
  "Cinnamon",
  "Cardamom",
  "Geranium",
  "Violet",
  "Leather",
];

const BASE_NOTES = [
  "Oud",
  "Amber",
  "Vanilla",
  "Musk",
  "Sandalwood",
  "Cedarwood",
  "Patchouli",
  "Tobacco",
  "Tonka Bean",
];

const STRENGTH_OPTIONS = [
  { value: "", label: "Select How Strong You Want It *" },
  { value: "Soft", label: "Soft — subtle & intimate" },
  { value: "Moderate", label: "Moderate — balanced daily wear" },
  { value: "Strong", label: "Strong — bold & long-lasting" },
  { value: "Very Strong", label: "Very Strong — high extrait concentration" },
];

const PROJECTION_OPTIONS = [
  { value: "", label: "Select Projection Preference *" },
  { value: "Personal — stays close to skin", label: "Personal — stays close to skin" },
  { value: "Noticeable — people nearby smell it", label: "Noticeable — people nearby smell it" },
  { value: "Loud — fills the room", label: "Loud — fills the room" },
];

const FEELING_OPTIONS = [
  { value: "", label: "Select Desired Vibe & Feeling *" },
  { value: "Clean & Professional", label: "Clean & Professional" },
  { value: "Romantic", label: "Romantic" },
  { value: "Luxurious", label: "Luxurious" },
  { value: "Bold", label: "Bold" },
  { value: "Sexy", label: "Sexy" },
  { value: "Fresh", label: "Fresh" },
  { value: "Elegant", label: "Elegant" },
  { value: "Mysterious", label: "Mysterious" },
  { value: "Energetic", label: "Energetic" },
];

const OCCASION_OPTIONS = [
  { value: "", label: "Select When You Will Mostly Wear It *" },
  { value: "Office", label: "Office" },
  { value: "Daily Wear", label: "Daily Wear" },
  { value: "Dates", label: "Dates" },
  { value: "Weddings & Events", label: "Weddings & Events" },
  { value: "Night Out", label: "Night Out" },
  { value: "Gym & Casual", label: "Gym & Casual" },
  { value: "Special Occasions", label: "Special Occasions" },
];

const WEATHER_OPTIONS = [
  { value: "", label: "Select Preferred Weather *" },
  { value: "Summer", label: "Summer" },
  { value: "Winter", label: "Winter" },
  { value: "All Season", label: "All Season" },
];

const DISLIKE_OPTIONS = [
  "Oud",
  "Sweetness",
  "Rose",
  "Tobacco",
  "Leather",
  "Citrus",
  "Musk",
  "Vanilla",
  "Other",
];

const PROVINCES = [
  { value: "", label: "Select Province *" },
  { value: "Punjab", label: "Punjab" },
  { value: "Sindh", label: "Sindh" },
  { value: "Khyber Pakhtunkhwa", label: "Khyber Pakhtunkhwa" },
  { value: "Balochistan", label: "Balochistan" },
  { value: "Islamabad Capital Territory", label: "Islamabad Capital Territory" },
  { value: "Azad Kashmir", label: "Azad Kashmir" },
  { value: "Gilgit-Baltistan", label: "Gilgit-Baltistan" },
];

const SIZES = [
  { ml: 50, price: 2500, label: "50ml Flacon — PKR 2,500" },
  { ml: 100, price: 4200, label: "100ml Flacon — PKR 4,200" },
];

const COD_FEE = 200;

export function BespokeOrderForm() {
  // Form State
  const [targetAudience, setTargetAudience] = useState("");
  const [scentType, setScentType] = useState("");
  const [topNotes, setTopNotes] = useState<string[]>([]);
  const [heartNotes, setHeartNotes] = useState<string[]>([]);
  const [baseNotes, setBaseNotes] = useState<string[]>([]);
  const [strength, setStrength] = useState("");
  const [projection, setProjection] = useState("");
  const [feeling, setFeeling] = useState("");
  const [occasion, setOccasion] = useState("");
  const [weather, setWeather] = useState("");
  const [lovedPerfume, setLovedPerfume] = useState("");
  const [dislikes, setDislikes] = useState<string[]>([]);
  const [otherDislike, setOtherDislike] = useState("");
  const [customBottleName, setCustomBottleName] = useState("");

  // Customer & Shipping
  const [selectedSize, setSelectedSize] = useState<number>(100);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [nearbySign, setNearbySign] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Status
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placedBespokeOrder, setPlacedBespokeOrder] = useState<{
    orderNumber: string;
    total: number;
    fullName: string;
    date: string;
    deliveryDate: string;
  } | null>(null);

  const bottlePrice = SIZES.find((s) => s.ml === selectedSize)?.price ?? 4200;
  const total = bottlePrice + COD_FEE;

  // Toggle helper for 1–3 notes limit
  const toggleNote = (
    note: string,
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    errorKey: string,
  ) => {
    if (current.includes(note)) {
      setter(current.filter((n) => n !== note));
    } else {
      if (current.length >= 3) {
        setErrors((prev) => ({
          ...prev,
          [errorKey]: "You can choose a maximum of 3 notes for this tier.",
        }));
        return;
      }
      setter([...current, note]);
    }
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[errorKey];
      return copy;
    });
  };

  const toggleDislike = (item: string) => {
    setDislikes((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!targetAudience) errs["targetAudience"] = "Please select who this fragrance is for";
    if (!scentType) errs["scentType"] = "Please select your preferred scent profile";
    if (topNotes.length === 0) errs["topNotes"] = "Please select at least 1 top note (1–3 allowed)";
    if (heartNotes.length === 0) errs["heartNotes"] = "Please select at least 1 heart note (1–3 allowed)";
    if (baseNotes.length === 0) errs["baseNotes"] = "Please select at least 1 base note (1–3 allowed)";
    if (!strength) errs["strength"] = "Please select your desired strength";
    if (!projection) errs["projection"] = "Please select your projection preference";
    if (!feeling) errs["feeling"] = "Please select what feeling your perfume should give";
    if (!occasion) errs["occasion"] = "Please select when you will mostly wear it";
    if (!weather) errs["weather"] = "Please select preferred weather";

    // Customer details
    if (!fullName.trim()) errs["fullName"] = "Full name is required";
    const cleanPhone = phone.replace(/[\s\-]/g, "");
    if (!phone.trim()) {
      errs["phone"] = "Contact number is required";
    } else if (!/^(\+92|0)?3[0-9]{9}$/.test(cleanPhone)) {
      errs["phone"] = "Enter a valid Pakistani mobile number (e.g. 0300 1234567)";
    }
    if (!address.trim()) errs["address"] = "Delivery address is required";
    if (!province.trim()) errs["province"] = "Please select your province";
    if (!city.trim()) errs["city"] = "City is required";
    if (!nearbySign.trim()) errs["nearbySign"] = "Landmark / nearby sign is required for courier";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs["email"] = "Please enter a valid email address";
    }

    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    const errorKeys = Object.keys(errs);
    if (errorKeys.length > 0) {
      setErrors(errs);
      const firstKey = errorKeys[0];
      if (firstKey) {
        const firstEl = document.getElementById(firstKey);
        if (firstEl) firstEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const orderNumber = `VR-BESPOKE-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date();
    const orderDateFormatted = now.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(deliveryDateObj.getDate() + 5);
    const estimatedDeliveryFormatted = deliveryDateObj.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const bespokeFormula = {
      audience: targetAudience,
      scent_type: scentType,
      top_notes: topNotes,
      heart_notes: heartNotes,
      base_notes: baseNotes,
      strength,
      projection,
      feeling,
      occasion,
      weather,
      favorite_reference: lovedPerfume || "None specified",
      dislikes: dislikes.includes("Other") && otherDislike ? [...dislikes.filter((d) => d !== "Other"), `Other (${otherDislike})`] : dislikes,
      engraved_name: customBottleName || "VAROTY ATELIER",
    };

    const orderPayload = {
      order_number: orderNumber,
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || null,
      address: address.trim(),
      province: province.trim(),
      city: city.trim(),
      nearby_sign: nearbySign.trim(),
      coupon_code: "BESPOKE-FORMULATION",
      notes: specialInstructions.trim() ? `[Bespoke Order] ${specialInstructions.trim()}` : "[Bespoke Order Formulation]",
      items: [
        {
          slug: "custom-bespoke-fragrance",
          name: `Custom Bespoke Fragrance (${bespokeFormula.engraved_name})`,
          size: selectedSize,
          qty: 1,
          price: bottlePrice,
          total: bottlePrice,
          bespoke_formula: bespokeFormula,
        },
      ],
      subtotal: bottlePrice,
      cod_fee: COD_FEE,
      total: total,
      status: "pending_formulation",
    };

    try {
      // 1. Insert into Supabase Orders
      const { error: sbError } = await supabase.from("orders").insert([orderPayload]);
      if (sbError) {
        console.warn("Supabase bespoke order insert warning:", sbError);
      }

      // 2. Dispatch Automated WhatsApp Notification to Store Owner (+923160232011)
      const bespokeWhatsAppMessage = `👑 *VAROTY BESPOKE FORMULATION ORDER*\n` +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `🆔 *Order ID:* #${orderNumber}\n` +
        `👤 *Client:* ${fullName.trim()}\n` +
        `📞 *Phone:* ${phone.trim()}\n` +
        (email.trim() ? `✉️ *Email:* ${email.trim()}\n` : "") +
        `📍 *Delivery Address:* ${address.trim()}, ${city.trim()}\n` +
        `🧴 *Bottle Size:* ${selectedSize}ml\n` +
        `🌿 *Top Notes:* ${topNotes.join(", ") || "Custom Blend"}\n` +
        `🌸 *Heart Notes:* ${heartNotes.join(", ") || "Custom Blend"}\n` +
        `🪵 *Base Notes:* ${baseNotes.join(", ") || "Custom Blend"}\n` +
        `💰 *Estimated Total:* PKR ${price.toLocaleString("en-PK")}\n` +
        `📦 *Payment Method:* Cash on Delivery (COD)\n` +
        (specialInstructions.trim() ? `📝 *Special Instructions:* ${specialInstructions.trim()}\n` : "") +
        `━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚡ *Action:* Please review custom formulation and contact client.`;

      const bespokeUrl = generateWhatsAppUrl(STORE_OWNER_WHATSAPP, bespokeWhatsAppMessage);
      if (typeof window !== "undefined") {
        try {
          window.open(bespokeUrl, "_blank", "noopener,noreferrer");
        } catch {
          // ignore popup blocker
        }
      }

      setPlacedBespokeOrder({
        orderNumber,
        total,
        fullName: fullName.trim(),
        date: orderDateFormatted,
        deliveryDate: estimatedDeliveryFormatted,
      });
    } catch (err: any) {
      console.error("Failed to place bespoke order:", err);
      setSubmitError(err?.message || "Failed to submit bespoke order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setPlacedBespokeOrder(null);
    setTopNotes([]);
    setHeartNotes([]);
    setBaseNotes([]);
    setDislikes([]);
    setLovedPerfume("");
    setOtherDislike("");
    setCustomBottleName("");
    setErrors({});
  };

  return (
    <div className="mt-12 sm:mt-20 border-t border-white/10 pt-12 sm:pt-20">
      <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-b from-[#141414] via-[#0d0d0d] to-black p-4 sm:p-8 md:p-14 shadow-2xl backdrop-blur-2xl">
        {/* Glow Effects */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full opacity-20 blur-[120px]"
          style={{ background: "radial-gradient(circle, #dfba73 0%, transparent 70%)" }}
        />

        {/* Section Header */}
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold font-garamond">
            <FlaskConical className="h-3.5 w-3.5" />
            VAROTY ATELIER · BESPOKE CREATION
          </div>
          <h2 className="display mt-4 sm:mt-5 text-2xl sm:text-4xl md:text-5xl text-white font-bold tracking-tight font-garamond">
            Order Your Custom Fragrance
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed">
            Craft a one-of-a-kind perfume tailored precisely to your chemistry and style. Select your preferred accords, notes, and mood—our master perfumers will hand-compound and age your bespoke flacon.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 mt-8 sm:mt-14 max-w-4xl mx-auto space-y-8 sm:space-y-12">
          {/* STEP 1: IDENTITY & PROFILE */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-lg">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-gold font-garamond">
                1
              </span>
              <h3 className="display text-xl text-white">Target Profile & Scent Family</h3>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {/* Question 1 */}
              <div id="targetAudience">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Who is this fragrance for? <span className="text-gold">*</span>
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => {
                    setTargetAudience(e.target.value);
                    setErrors((p) => ({ ...p, targetAudience: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["targetAudience"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {TARGET_AUDIENCE.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["targetAudience"] && (
                  <p className="mt-1.5 text-xs text-red-400">{errors["targetAudience"]}</p>
                )}
              </div>

              {/* Question 2 */}
              <div id="scentType">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  What type of scent do you usually like? <span className="text-gold">*</span>
                </label>
                <select
                  value={scentType}
                  onChange={(e) => {
                    setScentType(e.target.value);
                    setErrors((p) => ({ ...p, scentType: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["scentType"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {SCENT_TYPES.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["scentType"] && (
                  <p className="mt-1.5 text-xs text-red-400">{errors["scentType"]}</p>
                )}
              </div>
            </div>
          </div>

          {/* STEP 2: NOTE PYRAMIDS (1–3 SELECT) */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-lg space-y-8">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-gold font-garamond">
                2
              </span>
              <div className="flex-1">
                <h3 className="display text-xl text-white">Select Your Fragrance Pyramid Notes</h3>
                <p className="text-xs text-white/50">Choose 1 to 3 favorite notes for each stage of evaporation</p>
              </div>
            </div>

            {/* Top Notes */}
            <div id="topNotes">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 font-garamond">
                  <Droplet className="h-3.5 w-3.5 text-gold" />
                  Top Notes (First Impression) <span className="text-gold">*</span>
                </label>
                <span className="text-xs text-gold/90 font-mono">
                  {topNotes.length} / 3 selected
                </span>
              </div>
              <p className="mt-1 text-xs text-white/50">Lively, fresh burst experienced in the first 15 minutes.</p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {TOP_NOTES.map((note) => {
                  const active = topNotes.includes(note);
                  return (
                    <button
                      type="button"
                      key={note}
                      onClick={() => toggleNote(note, topNotes, setTopNotes, "topNotes")}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-300 border ${active
                        ? "border-gold bg-gold text-black shadow-[0_0_15px_rgba(223,186,115,0.4)]"
                        : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white"
                        }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {note}
                    </button>
                  );
                })}
              </div>
              {errors["topNotes"] && <p className="mt-2 text-xs text-red-400">{errors["topNotes"]}</p>}
            </div>

            {/* Heart Notes */}
            <div id="heartNotes" className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 font-garamond">
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  Heart Notes (Core Character) <span className="text-gold">*</span>
                </label>
                <span className="text-xs text-gold/90 font-mono">
                  {heartNotes.length} / 3 selected
                </span>
              </div>
              <p className="mt-1 text-xs text-white/50">The distinctive core bloom that defines the perfume's soul.</p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {HEART_NOTES.map((note) => {
                  const active = heartNotes.includes(note);
                  return (
                    <button
                      type="button"
                      key={note}
                      onClick={() => toggleNote(note, heartNotes, setHeartNotes, "heartNotes")}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-300 border ${active
                        ? "border-gold bg-gold text-black shadow-[0_0_15px_rgba(223,186,115,0.4)]"
                        : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white"
                        }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {note}
                    </button>
                  );
                })}
              </div>
              {errors["heartNotes"] && <p className="mt-2 text-xs text-red-400">{errors["heartNotes"]}</p>}
            </div>

            {/* Base Notes */}
            <div id="baseNotes" className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 font-garamond">
                  <Flame className="h-3.5 w-3.5 text-gold" />
                  Base Notes (Enduring Trail & Sillage) <span className="text-gold">*</span>
                </label>
                <span className="text-xs text-gold/90 font-mono">
                  {baseNotes.length} / 3 selected
                </span>
              </div>
              <p className="mt-1 text-xs text-white/50">Rich, lingering woods, ambers, and resins lasting 8+ hours on skin.</p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {BASE_NOTES.map((note) => {
                  const active = baseNotes.includes(note);
                  return (
                    <button
                      type="button"
                      key={note}
                      onClick={() => toggleNote(note, baseNotes, setBaseNotes, "baseNotes")}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-300 border ${active
                        ? "border-gold bg-gold text-black shadow-[0_0_15px_rgba(223,186,115,0.4)]"
                        : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white"
                        }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {note}
                    </button>
                  );
                })}
              </div>
              {errors["baseNotes"] && <p className="mt-2 text-xs text-red-400">{errors["baseNotes"]}</p>}
            </div>
          </div>

          {/* STEP 3: INTENSITY & SILLAGE */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-lg">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-gold font-garamond">
                3
              </span>
              <h3 className="display text-xl text-white">Performance & Aura</h3>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {/* Question 6: Strength */}
              <div id="strength">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  How strong do you want it? <span className="text-gold">*</span>
                </label>
                <select
                  value={strength}
                  onChange={(e) => {
                    setStrength(e.target.value);
                    setErrors((p) => ({ ...p, strength: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["strength"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {STRENGTH_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["strength"] && <p className="mt-1.5 text-xs text-red-400">{errors["strength"]}</p>}
              </div>

              {/* Question 7: Projection */}
              <div id="projection">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  What kind of projection do you prefer? <span className="text-gold">*</span>
                </label>
                <select
                  value={projection}
                  onChange={(e) => {
                    setProjection(e.target.value);
                    setErrors((p) => ({ ...p, projection: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["projection"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {PROJECTION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["projection"] && <p className="mt-1.5 text-xs text-red-400">{errors["projection"]}</p>}
              </div>

              {/* Question 8: Feeling */}
              <div id="feeling">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  What feeling should your perfume give? <span className="text-gold">*</span>
                </label>
                <select
                  value={feeling}
                  onChange={(e) => {
                    setFeeling(e.target.value);
                    setErrors((p) => ({ ...p, feeling: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["feeling"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {FEELING_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["feeling"] && <p className="mt-1.5 text-xs text-red-400">{errors["feeling"]}</p>}
              </div>

              {/* Question 9: Occasion */}
              <div id="occasion">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  When will you mostly wear it? <span className="text-gold">*</span>
                </label>
                <select
                  value={occasion}
                  onChange={(e) => {
                    setOccasion(e.target.value);
                    setErrors((p) => ({ ...p, occasion: "" }));
                  }}
                  className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["occasion"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {OCCASION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors["occasion"] && <p className="mt-1.5 text-xs text-red-400">{errors["occasion"]}</p>}
              </div>
            </div>

            {/* Question 10: Weather */}
            <div id="weather" className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Preferred Weather / Seasonality <span className="text-gold">*</span>
              </label>
              <select
                value={weather}
                onChange={(e) => {
                  setWeather(e.target.value);
                  setErrors((p) => ({ ...p, weather: "" }));
                }}
                className={`mt-2.5 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white transition-colors focus:border-gold focus:outline-none ${errors["weather"] ? "border-red-500" : "border-white/20"
                  }`}
              >
                {WEATHER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value} className="bg-neutral-900 text-white">
                    {o.label}
                  </option>
                ))}
              </select>
              {errors["weather"] && <p className="mt-1.5 text-xs text-red-400">{errors["weather"]}</p>}
            </div>
          </div>

          {/* STEP 4: PREFERENCES & INSPIRATIONS */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 md:p-8 backdrop-blur-lg space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-gold font-garamond">
                4
              </span>
              <h3 className="display text-xl text-white">Affinities & Exclusions</h3>
            </div>

            {/* Question 11: Free-text beloved perfume */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Do you have a perfume you already love? (Optional Reference)
              </label>
              <input
                type="text"
                value={lovedPerfume}
                onChange={(e) => setLovedPerfume(e.target.value)}
                placeholder="Example: Dior Sauvage, Bleu de Chanel, Baccarat Rouge 540..."
                className="mt-2.5 w-full rounded-xl border border-white/20 bg-black/80 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
            </div>

            {/* Question 12: Anything you absolutely dislike */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Anything you absolutely dislike? (Select all that apply)
              </label>
              <p className="mt-1 text-xs text-white/50">We will strictly avoid these notes in your custom formula.</p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {DISLIKE_OPTIONS.map((item) => {
                  const active = dislikes.includes(item);
                  return (
                    <button
                      type="button"
                      key={item}
                      onClick={() => toggleDislike(item)}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-300 border ${active
                        ? "border-red-500 bg-red-500/20 text-red-300"
                        : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white"
                        }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {item}
                    </button>
                  );
                })}
              </div>

              {dislikes.includes("Other") && (
                <input
                  type="text"
                  value={otherDislike}
                  onChange={(e) => setOtherDislike(e.target.value)}
                  placeholder="Specify other ingredients you dislike..."
                  className="mt-3 w-full rounded-xl border border-white/20 bg-black/80 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* STEP 5: FLACON SIZE & DELIVERY DETAILS */}
          <div className="rounded-2xl border border-gold/30 bg-gold/[0.03] p-4 sm:p-6 md:p-8 backdrop-blur-lg space-y-6">
            <div className="flex items-center gap-3 border-b border-gold/20 pb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-xs font-bold text-black font-garamond">
                5
              </span>
              <div>
                <h3 className="display text-xl text-white">Bottle Size & Delivery Address</h3>
                <p className="text-xs text-white/50">Cash on Delivery across Pakistan (PKR 200 flat delivery)</p>
              </div>
            </div>

            {/* Size selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Choose Bottle Size <span className="text-gold">*</span>
              </label>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {SIZES.map((s) => {
                  const active = selectedSize === s.ml;
                  return (
                    <button
                      type="button"
                      key={s.ml}
                      onClick={() => setSelectedSize(s.ml)}
                      className={`flex items-center justify-between rounded-xl p-4 border text-left transition-all ${active
                        ? "border-gold bg-gold/15 text-white shadow-[0_0_15px_rgba(223,186,115,0.2)]"
                        : "border-white/15 bg-black/60 text-white/70 hover:border-white/40"
                        }`}
                    >
                      <div>
                        <p className="font-semibold text-white font-garamond">{s.ml}ml Eau de Parfum</p>
                      </div>
                      <span className="display text-lg text-gold font-bold font-garamond">{formatPrice(s.price)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Engraving */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Custom Name / Bottle Inscription (Complimentary)
              </label>
              <input
                type="text"
                value={customBottleName}
                onChange={(e) => setCustomBottleName(e.target.value)}
                maxLength={30}
                placeholder="e.g. AURA NO. 1"
                className="mt-2.5 w-full rounded-xl border border-white/20 bg-black/80 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none uppercase font-mono tracking-widest"
              />
            </div>

            {/* Customer Contact Fields */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div id="fullName">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Full Name <span className="text-gold">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((p) => ({ ...p, fullName: "" }));
                  }}
                  placeholder="e.g. Usman Tariq"
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["fullName"] ? "border-red-500" : "border-white/20"
                    }`}
                />
                {errors["fullName"] && <p className="mt-1 text-xs text-red-400">{errors["fullName"]}</p>}
              </div>

              <div id="phone">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Phone Number <span className="text-gold">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((p) => ({ ...p, phone: "" }));
                  }}
                  placeholder="0300 1234567"
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["phone"] ? "border-red-500" : "border-white/20"
                    }`}
                />
                {errors["phone"] && <p className="mt-1 text-xs text-red-400">{errors["phone"]}</p>}
              </div>

              <div id="email">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: "" }));
                  }}
                  placeholder="youremail@example.com"
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["email"] ? "border-red-500" : "border-white/20"
                    }`}
                />
                {errors["email"] && <p className="mt-1 text-xs text-red-400">{errors["email"]}</p>}
              </div>

              <div id="province">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Province <span className="text-gold">*</span>
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setErrors((p) => ({ ...p, province: "" }));
                  }}
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["province"] ? "border-red-500" : "border-white/20"
                    }`}
                >
                  {PROVINCES.map((p) => (
                    <option key={p.value} value={p.value} className="bg-neutral-900 text-white">
                      {p.label}
                    </option>
                  ))}
                </select>
                {errors["province"] && <p className="mt-1 text-xs text-red-400">{errors["province"]}</p>}
              </div>

              <div id="city">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  City <span className="text-gold">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setErrors((p) => ({ ...p, city: "" }));
                  }}
                  placeholder="e.g. Lahore, Karachi, Islamabad"
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["city"] ? "border-red-500" : "border-white/20"
                    }`}
                />
                {errors["city"] && <p className="mt-1 text-xs text-red-400">{errors["city"]}</p>}
              </div>

              <div id="nearbySign">
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                  Nearby Sign <span className="text-gold">*</span>
                </label>
                <input
                  type="text"
                  value={nearbySign}
                  onChange={(e) => {
                    setNearbySign(e.target.value);
                    setErrors((p) => ({ ...p, nearbySign: "" }));
                  }}
                  placeholder="e.g. Near Shell Pump, Main Market"
                  className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3.5 text-sm text-white focus:border-gold focus:outline-none ${errors["nearbySign"] ? "border-red-500" : "border-white/20"
                    }`}
                />
                {errors["nearbySign"] && <p className="mt-1 text-xs text-red-400">{errors["nearbySign"]}</p>}
              </div>
            </div>

            <div id="address">
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Full Delivery Address <span className="text-gold">*</span>
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setErrors((p) => ({ ...p, address: "" }));
                }}
                placeholder="House / Apartment #, Street, Block / Sector..."
                className={`mt-2 w-full rounded-xl border bg-black/80 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none ${errors["address"] ? "border-red-500" : "border-white/20"
                  }`}
              />
              {errors["address"] && <p className="mt-1 text-xs text-red-400">{errors["address"]}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/80 font-garamond">
                Special Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please make it extra fresh in opening, or add a subtle smoky touch..."
                className="mt-2 w-full rounded-xl border border-white/20 bg-black/80 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {/* SUBMIT BAR */}
          <div className="rounded-2xl border border-gold/40 bg-black/90 p-6 md:p-8 backdrop-blur-xl">
            {submitError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-gradient-to-r from-[#dfba73] via-[#f3e5ab] to-[#dfba73] py-4 text-xs font-bold uppercase tracking-[0.2em] text-black transition-all hover:opacity-95 hover:shadow-[0_0_30px_rgba(223,186,115,0.4)] disabled:opacity-50 flex items-center justify-center gap-2 font-garamond"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting Your Request...
                </>
              ) : (
                <>
                  Submit Request <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* SUCCESS CONFIRMATION MODAL */}
      <AnimatePresence>
        {placedBespokeOrder && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-gold/40 bg-[#0e0e0e] p-6 sm:p-8 text-center shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold">
                <CheckCircle2 className="h-10 w-10" />
              </div>

              <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold font-garamond">
                ✨ Request Received
              </span>

              <h3 className="display mt-3 text-2xl sm:text-3xl font-bold text-white font-garamond">
                Thanks for visiting.
              </h3>

              <p className="mt-3 text-base text-white/80 leading-relaxed font-medium">
                Varoty team will contact you in 24 hours.
              </p>

              <p className="mt-2 text-xs text-white/50 leading-relaxed">
                Your bespoke fragrance request has been submitted successfully. Our master perfumers will review your selections and reach out to discuss your custom formula.
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="mt-8 w-full rounded-xl bg-gold py-3 text-xs font-bold uppercase tracking-widest text-black hover:bg-gold/90 transition-colors font-garamond"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
