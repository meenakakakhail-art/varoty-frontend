import { useState, useRef } from "react";
import { Upload, Link as LinkIcon, Image as ImageIcon, X, Check } from "lucide-react";
import { localImages } from "@/lib/products";

interface ImageUploaderProps {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUploader({ value, onChange, label = "Product Image" }: ImageUploaderProps) {
  const [tab, setTab] = useState<"upload" | "url" | "presets">("upload");
  const [urlInput, setUrlInput] = useState(value || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPEG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        onChange(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onChange(urlInput.trim());
    }
  };

  const handlePresetSelect = (presetKey: string) => {
    const imgUrl = localImages[presetKey];
    if (imgUrl) {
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
            onClick={() => onChange("")}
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
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 hover:border-[#D4AF37]/50 rounded-2xl p-6 text-center cursor-pointer transition-all bg-white/[0.02] hover:bg-white/[0.04]"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
              <p className="text-sm text-white font-medium">Click or drag image to upload</p>
              <p className="text-xs text-white/40 mt-1">PNG, JPG, WebP up to 10MB</p>
            </div>
          )}

          {/* Direct URL Input */}
          {tab === "url" && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/fragrance.png"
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
                    <img src={img} alt={key} className="w-full h-full object-contain" />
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
