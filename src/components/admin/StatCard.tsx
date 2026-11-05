import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  badge?: string;
  badgeType?: "positive" | "negative" | "neutral" | "warning";
  accentColor?: string;
}

export function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  badge,
  badgeType = "neutral",
}: StatCardProps) {
  const badgeColors = {
    positive: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    negative: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    neutral: "bg-white/5 text-white/70 border-white/10",
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#131316] border border-white/10 p-6 hover:border-[#D4AF37]/40 transition-all duration-300 group shadow-lg">
      {/* Subtle background glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#D4AF37]/5 rounded-full blur-2xl group-hover:bg-[#D4AF37]/10 transition-colors pointer-events-none" />

      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-mono uppercase tracking-widest text-white/50">
          {title}
        </span>
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37] group-hover:border-[#D4AF37]/30 group-hover:scale-110 transition-all">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
          {value}
        </h3>
        
        <div className="flex items-center gap-2 pt-2">
          {badge && (
            <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${badgeColors[badgeType]}`}>
              {badge}
            </span>
          )}
          {subtext && (
            <p className="text-xs text-white/40 truncate">
              {subtext}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
