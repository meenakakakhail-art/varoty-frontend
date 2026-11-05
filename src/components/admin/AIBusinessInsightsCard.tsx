import { useState, useEffect } from "react";
import { 
  Activity, 
  RefreshCw, 
  TrendingUp, 
  Receipt, 
  DollarSign, 
  Package, 
  ShieldCheck,
  AlertCircle,
  Loader2
} from "lucide-react";
import { getAIBusinessInsights } from "@/lib/ai-financial.functions";
import { toast } from "sonner";

interface AIBusinessInsightsCardProps {
  dateRange: string;
  startDate?: string | undefined;
  endDate?: string | undefined;
}

export function AIBusinessInsightsCard({ dateRange, startDate, endDate }: AIBusinessInsightsCardProps) {
  const [loading, setLoading] = useState(true);
  const [insightsData, setInsightsData] = useState<any>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string>("");

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await getAIBusinessInsights({
        data: { dateRange: dateRange as any, startDate, endDate },
      });
      setInsightsData(res);
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err: any) {
      console.error("AI Insights Error:", err);
      toast.error("Failed to load AI business insights");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [dateRange, startDate, endDate]);

  const insights = insightsData?.insights || [];

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "revenue":
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      case "expense":
        return <Receipt className="w-4 h-4 text-rose-400" />;
      case "profit":
        return <DollarSign className="w-4 h-4 text-[#D4AF37]" />;
      case "product":
        return <Package className="w-4 h-4 text-blue-400" />;
      case "operational":
      default:
        return <Activity className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#16161a] to-[#0f0f13] border border-[#D4AF37]/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(212,175,55,0.06)] relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D4AF37]/20 to-[#D4AF37]/5 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-wider text-white font-serif uppercase">
                AI Business Insights
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 uppercase">
                {dateRange.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-white/50">Automated pattern recognition & executive intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastRefreshed && (
            <span className="text-[11px] font-mono text-white/40 hidden sm:inline">
              Analyzed: {lastRefreshed}
            </span>
          )}
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50 flex items-center gap-1.5 text-xs font-mono"
            title="Refresh Insights"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#D4AF37]" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Insights Content */}
      <div className="mt-5 relative z-10">
        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center text-white/40 space-y-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#D4AF37]" />
            <p className="text-xs font-mono">Analyzing financial records & sales patterns...</p>
          </div>
        ) : insights.length === 0 ? (
          <div className="py-8 text-center text-white/40 text-xs">
            There is not enough data available to provide a reliable insight for this period.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((ins: any) => (
              <div
                key={ins.id}
                className={`p-4 rounded-xl border transition-all ${
                  ins.importance === "high"
                    ? "bg-rose-500/[0.03] border-rose-500/20 hover:border-rose-500/40"
                    : "bg-white/[0.02] border-white/5 hover:border-[#D4AF37]/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(ins.category)}
                    <span className="text-xs font-semibold text-white tracking-wide">{ins.title}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-white/40">
                    {ins.category}
                  </span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed font-sans">{ins.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Source Transparency Footer */}
      <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-white/40 relative z-10">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Factual analytics verified from Varoty internal orders & ledger entries.</span>
        </div>
        <span className="font-mono text-[10px] text-white/30 hidden sm:inline">Zero Guesswork</span>
      </div>
    </div>
  );
}
