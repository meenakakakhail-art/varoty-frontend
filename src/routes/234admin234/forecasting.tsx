import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getBusinessForecasting } from "@/lib/forecasting.functions";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Activity,
  Calendar,
  Layers,
  Cpu,
  Search,
  ArrowRight,
  AlertTriangle,
  Info,
  Loader2,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/234admin234/forecasting")({
  head: () => ({
    meta: [{ title: "Business Forecasting & Intelligence — VAROTY Admin" }],
  }),
  component: AdminForecastingPage,
});

import { AdminForecastingSkeleton } from "@/components/shared/Skeleton";

const GOLD_COLOR = "#D4AF37";
const EMERALD_COLOR = "#10B981";
const ROSE_COLOR = "#F43F5E";
const BLUE_COLOR = "#3B82F6";

function AdminForecastingPage() {
  const [loading, setLoading] = useState(true);
  const [horizon, setHorizon] = useState<1 | 3 | 6>(3);
  const [forecastData, setForecastData] = useState<any>(null);
  const [activeChartMetric, setActiveChartMetric] = useState<"revenue" | "expenses" | "profit">("revenue");
  const [productSearch, setProductSearch] = useState("");
  const [lastEvaluated, setLastEvaluated] = useState<string>("");

  const fetchForecast = async () => {
    try {
      setLoading(true);
      const res = await getBusinessForecasting({
        data: { horizon, forceRefresh: true },
      });
      setForecastData(res);
      setLastEvaluated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err: any) {
      console.error("[Forecasting Error]:", err);
      toast.error(err.message || "Failed to load forecast intelligence");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [horizon]);

  if (loading) {
    return <AdminForecastingSkeleton />;
  }

  const sufficiency = forecastData?.sufficiency;
  const isAvailable = forecastData?.forecastAvailable === true;
  const revForecast = forecastData?.revenueForecast;
  const expForecast = forecastData?.expenseForecast;
  const profForecast = forecastData?.profitForecast;
  const productDemand = forecastData?.productDemand || [];
  const anomalies = forecastData?.anomalies || [];

  // Filter products
  const filteredProducts = productDemand.filter((p: any) =>
    p.productName.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  // Combine Historical & Forecast points for the selected metric chart
  const getChartData = () => {
    if (!isAvailable) return [];

    let targetForecast: any = revForecast;
    if (activeChartMetric === "expenses") targetForecast = expForecast;
    if (activeChartMetric === "profit") targetForecast = profForecast;

    if (!targetForecast) return [];

    const histPoints = (targetForecast.historicalPoints || []).map((h: any) => ({
      period: h.period,
      label: h.monthLabel,
      actual: h.value,
      forecast: null,
      lowerBound: null,
      upperBound: null,
      isForecast: false,
    }));

    // Bridge: add the last actual value as start of forecast line for seamless visual continuity
    const lastHist = histPoints[histPoints.length - 1];

    const fcPoints = (targetForecast.forecastPoints || []).map((f: any, idx: number) => ({
      period: f.period,
      label: f.monthLabel,
      actual: null,
      forecast: f.forecast,
      lowerBound: f.lowerBound,
      upperBound: f.upperBound,
      isForecast: true,
    }));

    if (lastHist && fcPoints.length > 0) {
      // Set forecast origin at last historical point
      lastHist.forecast = lastHist.actual;
      lastHist.lowerBound = lastHist.actual;
      lastHist.upperBound = lastHist.actual;
    }

    return [...histPoints, ...fcPoints];
  };

  const chartData = getChartData();

  // Next month summary KPI values
  const nextRev = revForecast?.forecastPoints?.[0];
  const nextExp = expForecast?.forecastPoints?.[0];
  const nextProf = profForecast?.forecastPoints?.[0];

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col font-sans">
      <AdminHeader
        title="Business Forecasting & Intelligence"
        subtitle="Data science, time-series forecasting, and anomaly detection models"
        actions={
          <div className="flex items-center gap-3">
            {/* Forecast Horizon Selector */}
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
              {[
                { id: 1, label: "Next Month" },
                { id: 3, label: "Next 3 Months" },
                { id: 6, label: "Next 6 Months" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setHorizon(opt.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    horizon === opt.id
                      ? "bg-[#D4AF37] text-black font-semibold shadow-sm"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              onClick={fetchForecast}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50 flex items-center gap-1.5 text-xs font-mono"
              title="Retrain & Refresh Models"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#D4AF37]" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        }
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Top Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#131316] border border-white/10 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-white tracking-wider">
                  Model Engine Status:
                </span>
                {isAvailable ? (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Active & Evaluated
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    Awaiting Historical Depth
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/50">{sufficiency?.message}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-white/40">
            {lastEvaluated && <span>Last Evaluated: {lastEvaluated}</span>}
            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white/60">
              Grade: {sufficiency?.grade?.toUpperCase() || "N/A"}
            </span>
          </div>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* INSUFFICIENT DATA EMPTY STATE CARD                                */}
        {/* ----------------------------------------------------------------- */}
        {!isAvailable && !loading && (
          <div className="bg-[#131316] border border-amber-500/30 rounded-2xl p-8 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.15)]">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-base font-bold text-white font-serif uppercase tracking-wider">
                Forecasting Not Available Yet
              </h3>
              <p className="text-xs text-white/70 leading-relaxed">
                More historical data is required to build a reliable forecasting model.
                Varoty strictly adheres to a zero-hallucination rule and will not display fabricated predictions.
              </p>
            </div>

            <div className="inline-flex items-center gap-6 bg-black/40 border border-white/10 px-6 py-3 rounded-xl text-xs font-mono">
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Historical Periods Available</span>
                <span className="text-amber-400 font-bold text-base">{sufficiency?.periodsCount || 0}</span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Recommended Minimum</span>
                <span className="text-white font-bold text-base">{sufficiency?.minRequired || 3}</span>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* FORECASTING AVAILABLE: CARDS & CHARTS                             */}
        {/* ----------------------------------------------------------------- */}
        {isAvailable && (
          <>
            {/* KPI Cards: Revenue, Expenses, Profit Forecasts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Revenue Forecast Card */}
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4 hover:border-[#D4AF37]/30 transition-all shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-white/50">
                    Estimated Revenue (Next Month)
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-3xl font-bold font-mono text-emerald-400">
                    {formatPrice(nextRev?.forecast || 0)}
                  </p>
                  <p className="text-xs text-white/40 font-mono">
                    Estimated Range: {formatPrice(nextRev?.lowerBound || 0)} – {formatPrice(nextRev?.upperBound || 0)}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                  <span>Model: {revForecast?.selectedModel}</span>
                  <span>MAE: {formatPrice(revForecast?.evaluation?.mae || 0)}</span>
                </div>
              </div>

              {/* Expense Forecast Card */}
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4 hover:border-[#D4AF37]/30 transition-all shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-white/50">
                    Estimated Expenses (Next Month)
                  </span>
                  <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-3xl font-bold font-mono text-rose-400">
                    {formatPrice(nextExp?.forecast || 0)}
                  </p>
                  <p className="text-xs text-white/40 font-mono">
                    Estimated Range: {formatPrice(nextExp?.lowerBound || 0)} – {formatPrice(nextExp?.upperBound || 0)}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                  <span>Model: {expForecast?.selectedModel}</span>
                  <span>MAE: {formatPrice(expForecast?.evaluation?.mae || 0)}</span>
                </div>
              </div>

              {/* Profit Forecast Card */}
              <div className="bg-[#131316] border border-[#D4AF37]/30 rounded-2xl p-6 space-y-4 hover:border-[#D4AF37]/60 transition-all shadow-[0_0_25px_rgba(212,175,55,0.06)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                    Estimated Net Profit (Next Month)
                  </span>
                  <div className="p-2 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-3xl font-bold font-mono text-[#D4AF37]">
                    {formatPrice(nextProf?.forecast || 0)}
                  </p>
                  <p className="text-xs text-white/40 font-mono">
                    Estimated Range: {formatPrice(nextProf?.lowerBound || 0)} – {formatPrice(nextProf?.upperBound || 0)}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                  <span>Computed: Forecast Rev - Forecast Exp</span>
                  <span className="text-emerald-400">Factual Method</span>
                </div>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* MULTI-METRIC FORECAST TIME-SERIES CHART                          */}
            {/* --------------------------------------------------------------- */}
            <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-serif uppercase tracking-wider">
                    Historical Trajectory vs. Machine Learning Forecast
                  </h3>
                  <p className="text-xs text-white/40 font-mono">
                    Solid line: Confirmed actuals · Dashed line: Estimated forecast · Shaded area: 95% Confidence interval
                  </p>
                </div>

                {/* Metric Selector Tabs */}
                <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/5">
                  {[
                    { id: "revenue", label: "Revenue Forecast", color: EMERALD_COLOR },
                    { id: "expenses", label: "Expense Forecast", color: ROSE_COLOR },
                    { id: "profit", label: "Profit Forecast", color: GOLD_COLOR },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setActiveChartMetric(btn.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                        activeChartMetric === btn.id
                          ? "bg-white/10 text-white font-semibold border border-white/20"
                          : "text-white/50 hover:text-white"
                      }`}
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: btn.color }}
                      />
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Canvas */}
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" opacity={0.06} />
                    <XAxis
                      dataKey="label"
                      stroke="#ffffff"
                      opacity={0.4}
                      tick={{ fontSize: 11, fill: "#ffffff", opacity: 0.6 }}
                    />
                    <YAxis
                      stroke="#ffffff"
                      opacity={0.4}
                      tick={{ fontSize: 11, fill: "#ffffff", opacity: 0.6 }}
                      tickFormatter={(val) => `Rs. ${(val / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload || !payload.length) return null;
                        const dataPoint: any = payload[0]?.payload;
                        return (
                          <div className="bg-[#18181c] border border-white/20 p-3 rounded-xl text-xs space-y-1.5 shadow-2xl font-mono">
                            <p className="font-bold text-white border-b border-white/10 pb-1">
                              {label} {dataPoint.isForecast ? "(Estimated Forecast)" : "(Confirmed Actual)"}
                            </p>
                            {dataPoint.actual != null && (
                              <p className="text-white/70">
                                Actual: <span className="text-white font-bold">{formatPrice(dataPoint.actual)}</span>
                              </p>
                            )}
                            {dataPoint.forecast != null && (
                              <p className="text-[#D4AF37]">
                                Forecast: <span className="font-bold">{formatPrice(dataPoint.forecast)}</span>
                              </p>
                            )}
                            {dataPoint.lowerBound != null && (
                              <p className="text-white/40 text-[10px]">
                                Range: {formatPrice(dataPoint.lowerBound)} – {formatPrice(dataPoint.upperBound)}
                              </p>
                            )}
                          </div>
                        );
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      wrapperStyle={{ paddingBottom: "15px", fontSize: "11px", fontFamily: "monospace" }}
                    />

                    {/* Confidence Interval Shaded Area */}
                    <Area
                      type="monotone"
                      dataKey="upperBound"
                      name="Confidence Range (Upper)"
                      stroke="none"
                      fill={GOLD_COLOR}
                      fillOpacity={0.08}
                    />

                    {/* Historical Actuals (Solid Line) */}
                    <Line
                      type="monotone"
                      dataKey="actual"
                      name="Confirmed Historical"
                      stroke={
                        activeChartMetric === "revenue"
                          ? EMERALD_COLOR
                          : activeChartMetric === "expenses"
                          ? ROSE_COLOR
                          : GOLD_COLOR
                      }
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#131316", strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />

                    {/* Forecast Future (Dashed Line) */}
                    <Line
                      type="monotone"
                      dataKey="forecast"
                      name="Estimated Forecast"
                      stroke={GOLD_COLOR}
                      strokeWidth={2.5}
                      strokeDasharray="5 5"
                      dot={{ r: 4, fill: GOLD_COLOR }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Chart Disclaimer Footer */}
              <div className="flex items-center justify-between text-[11px] font-mono text-white/40 pt-2 border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Forecasts are model estimates and not guaranteed business outcomes.</span>
                </div>
                <span>95% Confidence Interval</span>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* PRODUCT DEMAND FORECASTING MATRIX                               */}
            {/* --------------------------------------------------------------- */}
            <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl space-y-4">
              <div className="p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-white/[0.01]">
                <div>
                  <h3 className="text-sm font-bold text-white font-serif uppercase tracking-wider">
                    Product Demand Forecasting & Trend Analysis
                  </h3>
                  <p className="text-xs text-white/40 font-mono">
                    Statistical unit demand projection based on historical sales velocity
                  </p>
                </div>

                <div className="relative w-64">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filter products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/30 border-b border-white/10 text-white/50 uppercase font-mono text-[10px]">
                    <tr>
                      <th className="px-6 py-3.5">Product</th>
                      <th className="px-6 py-3.5">Category / Gender</th>
                      <th className="px-6 py-3.5">Recent Monthly Avg</th>
                      <th className="px-6 py-3.5">Forecast (Next Month)</th>
                      <th className="px-6 py-3.5">Sales Trend</th>
                      <th className="px-6 py-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProducts.map((p: any) => (
                      <tr key={p.productId} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                              {p.imageUrl ? (
                                <img src={p.imageUrl} alt={p.productName} className="w-full h-full object-cover" />
                              ) : (
                                <Layers className="w-4 h-4 text-white/30" />
                              )}
                            </div>
                            <span className="truncate max-w-[200px]">{p.productName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-white/60 uppercase text-[11px]">
                          {p.gender} · {p.category}
                        </td>
                        <td className="px-6 py-4 font-mono text-white">
                          {p.recentMonthlyAvg} units
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-[#D4AF37]">
                          {p.available ? `${p.forecastNextMonth} units` : "—"}
                        </td>
                        <td className="px-6 py-4 font-mono">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              p.trend === "Increasing"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : p.trend === "Decreasing"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-white/5 text-white/50 border border-white/10"
                            }`}
                          >
                            <span>{p.trendSymbol}</span>
                            <span>{p.trend}</span>
                            {p.pctChange !== 0 && <span>({p.pctChange > 0 ? "+" : ""}{p.pctChange}%)</span>}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[11px]">
                          {p.available ? (
                            <span className="text-emerald-400">Evaluated</span>
                          ) : (
                            <span className="text-white/30">Insufficient Data</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* BUSINESS ANOMALY DETECTION & MODEL EVALUATION ROW                */}
            {/* --------------------------------------------------------------- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Business Anomalies Feed */}
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Activity className="w-4 h-4 text-[#D4AF37]" />
                    <h3 className="text-sm font-bold text-white font-serif uppercase tracking-wider">
                      Statistical Business Anomalies
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/50">
                    Z-Score & IQR Detection
                  </span>
                </div>

                {anomalies.length === 0 ? (
                  <div className="py-12 text-center text-white/40 text-xs font-mono space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400/40 mx-auto" />
                    <p>No unusual financial anomalies detected across the analyzed periods.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {anomalies.map((anom: any) => (
                      <div
                        key={anom.id}
                        className={`p-4 rounded-xl border ${
                          anom.severity === "high"
                            ? "bg-rose-500/[0.03] border-rose-500/20"
                            : "bg-white/[0.02] border-white/5"
                        } space-y-1.5`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white">{anom.metric} Anomaly</span>
                          <span className="text-[10px] font-mono text-white/40 uppercase">{anom.period}</span>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed font-sans">{anom.description}</p>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-white/40 pt-1">
                          <span>Actual: {formatPrice(anom.actualValue)}</span>
                          <span>Baseline: {formatPrice(anom.baselineMean)}</span>
                          <span className="text-[#D4AF37]">Dev: {anom.deviationPct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Model Performance & Backtesting */}
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Cpu className="w-4 h-4 text-[#D4AF37]" />
                    <h3 className="text-sm font-bold text-white font-serif uppercase tracking-wider">
                      Model Evaluation & Backtesting
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/50">
                    Walk-Forward Validation
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Revenue Model Details */}
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400">Revenue Forecasting Model</span>
                      <span className="text-[10px] font-mono text-white/40">Automated Best Fit</span>
                    </div>
                    <p className="text-xs font-mono text-white">{revForecast?.selectedModel}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono text-white/50 pt-1">
                      <div>MAE: <span className="text-white">{formatPrice(revForecast?.evaluation?.mae || 0)}</span></div>
                      <div>RMSE: <span className="text-white">{formatPrice(revForecast?.evaluation?.rmse || 0)}</span></div>
                    </div>
                  </div>

                  {/* Expense Model Details */}
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-rose-400">Expense Forecasting Model</span>
                      <span className="text-[10px] font-mono text-white/40">Automated Best Fit</span>
                    </div>
                    <p className="text-xs font-mono text-white">{expForecast?.selectedModel}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono text-white/50 pt-1">
                      <div>MAE: <span className="text-white">{formatPrice(expForecast?.evaluation?.mae || 0)}</span></div>
                      <div>RMSE: <span className="text-white">{formatPrice(expForecast?.evaluation?.rmse || 0)}</span></div>
                    </div>
                  </div>

                  <p className="text-[11px] font-mono text-white/40 leading-relaxed">
                    Models undergo walk-forward backtesting against historical segments. The model with lowest Mean Absolute Error (MAE) is selected automatically to minimize estimation deviation.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
