import { useState, useRef } from "react";
import { Upload, Link as LinkIcon, Image as ImageIcon, X, Check, Loader2 } from "lucide-react";
import { localImages } from "@/lib/products";
import { toast } from "sonner";

interface ImageUploaderProps {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
}

const MAX_DIMENSION = 900;
const WEBP_QUALITY = 0.82;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function compressImageToWebP(file: File): Promise<{ dataUrl: string; outputBytes: number }> {
  // Fast path: small already-WebP files (< 120 KB) don't need re-encoding
  if (file.type === "image/webp" && file.size <= 120 * 1024) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read image"));
      reader.readAsDataURL(file);
    });
    return { dataUrl, outputBytes: file.size };
  }

  const bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image"));
    };
    img.src = url;
  });

  const srcW = bitmap.naturalWidth || bitmap.width;
  const srcH = bitmap.naturalHeight || bitmap.height;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH, 1));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable");
  }
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);

  let dataUrl = canvas.toDataURL("image/webp", WEBP_QUALITY);
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/jpeg", WEBP_QUALITY);
  }

  const base64Length = dataUrl.length - (dataUrl.indexOf(",") + 1);
  const outputBytes = Math.round((base64Length * 3) / 4);
  return { dataUrl, outputBytes };
}

export function ImageUploader({ value, onChange, label = "Product Image" }: ImageUploaderProps) {
  const [tab, setTab] = useState<"upload" | "url" | "presets">("upload");
  const [urlInput, setUrlInput] = useState(value || "");
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [lastSavings, setLastSavings] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPEG, WebP).");
      return;
    }

    setProcessing(true);
    try {
      const { dataUrl, outputBytes } = await compressImageToWebP(file);
      onChange(dataUrl);
      setLastSavings(`${formatBytes(file.size)} → ${formatBytes(outputBytes)} WebP`);
    } catch (err) {
      console.error("Image compression failed:", err);
      toast.error("Failed to optimize image. Please try another file.");
    } finally {
      setProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      setLastSavings(null);
      onChange(urlInput.trim());
    }
  };

  const handlePresetSelect = (presetKey: string) => {
    const imgUrl = localImages[presetKey];
    if (imgUrl) {
      setLastSavings(null);
      onChange(imgUrl);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono uppercase tracking-wider text-white/70">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              setLastSavings(null);
              onChange("");
            }}
            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Remove Image</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Preview Box */}
        <div className="md:col-span-4 aspect-square rounded-2xl bg-[#0a0a0c] border border-white/10 overflow-hidden relative group flex items-center justify-center">
          {value ? (
            <img
              src={value}
              alt="Preview"
              decoding="async"
              className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="text-center p-6 space-y-2">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 mx-auto">
                <ImageIcon className="w-6 h-6" />
              </div>
              <p className="text-xs text-white/40">No image selected</p>
            </div>
          )}
          {processing && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-[#D4AF37]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Optimizing…</span>
            </div>
          )}
        </div>

        {/* Input Methods */}
        <div className="md:col-span-8 space-y-3">
          {/* Tab selector */}
          <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setTab("upload")}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                tab === "upload"
                  ? "bg-[#D4AF37] text-black font-semibold shadow-md"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload File</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("url")}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                tab === "url"
                  ? "bg-[#D4AF37] text-black font-semibold shadow-md"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Image URL</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("presets")}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                tab === "presets"
                  ? "bg-[#D4AF37] text-black font-semibold shadow-md"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Brand Bottles</span>
            </button>
          </div>

          {/* Upload Dropzone */}
          {tab === "upload" && (
            <div
              onClick={() => !processing && fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                dragging
                  ? "border-[#D4AF37] bg-[#D4AF37]/10"
                  : "border-white/20 hover:border-[#D4AF37]/50 bg-white/[0.02] hover:bg-white/[0.04]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              {processing ? (
                <Loader2 className="w-8 h-8 text-[#D4AF37] mx-auto mb-2 animate-spin" />
              ) : (
                <Upload className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
              )}
              <p className="text-sm text-white font-medium">
                {processing ? "Compressing to fast WebP…" : "Click or drag image to upload"}
              </p>
              <p className="text-xs text-white/40 mt-1">
                Auto-optimized to WebP (max 900px) for instant loading
              </p>
              {lastSavings && (
                <p className="text-[11px] font-mono text-emerald-400 mt-2">
                  Ready in &lt;1s: {lastSavings}
                </p>
              )}
            </div>
          )}

          {/* Direct URL Input */}
          {tab === "url" && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/fragrance.webp"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={handleUrlSubmit}
                  className="px-4 py-2.5 bg-[#D4AF37] text-black font-medium text-xs rounded-xl hover:bg-[#c59f2d] transition-colors shrink-0"
                >
                  Set URL
                </button>
              </div>
              <p className="text-[11px] text-white/40">Paste a direct link to any hosted image asset.</p>
            </div>
          )}

          {/* Preset Bottles */}
          {tab === "presets" && (
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {Object.keys(localImages).map((key) => {
                const img = localImages[key];
                const isSelected = value === img;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetSelect(key)}
                    className={`aspect-square rounded-xl p-1 border flex flex-col items-center justify-center relative overflow-hidden transition-all ${
                      isSelected
                        ? "border-[#D4AF37] bg-[#D4AF37]/10"
                        : "border-white/10 bg-white/5 hover:border-white/30"
                    }`}
                  >
                    <img src={img} alt={key} loading="lazy" decoding="async" className="w-full h-full object-contain" />
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#D4AF37] text-black flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
