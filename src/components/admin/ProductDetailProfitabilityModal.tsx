import { useState, useEffect } from "react";
import { X, Loader2, Package, TrendingUp, TrendingDown, DollarSign, Calendar, AlertTriangle } from "lucide-react";
import { getProductDetailProfitability } from "@/lib/product-profitability.functions";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

interface ProductDetailProfitabilityModalProps {
  isOpen: boolean;
  productId: string | null;
  onClose: () => void;
}

export function ProductDetailProfitabilityModal({
  isOpen,
  productId,
  onClose,
}: ProductDetailProfitabilityModalProps) {
  if (!isOpen || !productId) return null;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await getProductDetailProfitability({
        data: { productId, year: selectedYear },
      });
      setData(res);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load product detail profitability");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [productId, selectedYear]);

  const product = data?.product;
  const summary = data?.summary || { totalUnits: 0, totalRevenue: 0, totalCOGS: null, totalGrossProfit: null, totalMargin: null };
  const monthlyHistory = data?.monthlyHistory || [];
  const hasCostData = product?.hasCostData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-[#131316] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            {product?.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-12 h-12 rounded-xl object-cover border border-white/10"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
                <Package className="w-6 h-6" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white font-serif">{product?.name || "Product Performance"}</h2>
                {product && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#D4AF37] uppercase">
                    {product.gender} · {product.category}
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50">Historical Revenue, COGS & Gross Profit Breakdown</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
              <p className="text-xs font-mono">Loading product financial metrics...</p>
            </div>
          ) : !product ? (
            <div className="py-12 text-center text-white/40 text-xs">Product details not available</div>
          ) : (
            <>
              {/* Product Price & Cost Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Selling Price</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">
                    {formatPrice(product.sellingPrice)}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Cost Price (COGS)</span>
                  <span className="text-sm font-bold text-rose-400 font-mono mt-1 block">
                    {hasCostData ? formatPrice(product.costPrice) : "Cost Unavailable"}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Total Units Sold</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">{summary.totalUnits} units</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Total Revenue</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono mt-1 block">
                    {formatPrice(summary.totalRevenue)}
                  </span>
                </div>
              </div>

              {!hasCostData && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Cost data unavailable for this product. Add a Cost Price in Admin Product Settings to calculate Gross Profit and Margins accurately.
                  </span>
                </div>
              )}

              {/* Profitability Highlights Grid */}
              {hasCostData && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                    <span className="text-[11px] font-mono text-white/50 uppercase">Total COGS</span>
                    <p className="text-lg font-bold font-mono text-rose-400 mt-1">{formatPrice(summary.totalCOGS)}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                    <span className="text-[11px] font-mono text-white/50 uppercase">Gross Profit / Loss</span>
                    <p
                      className={`text-lg font-bold font-mono mt-1 ${
                        (summary.totalGrossProfit || 0) >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {formatPrice(summary.totalGrossProfit || 0)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                    <span className="text-[11px] font-mono text-white/50 uppercase">Gross Margin %</span>
                    <p className="text-lg font-bold font-mono text-[#D4AF37] mt-1">
                      {summary.totalMargin != null ? `${summary.totalMargin.toFixed(1)}%` : "0%"}
                    </p>
                  </div>
                </div>
              )}

              {/* 12-Month Performance Trend Chart */}
              <div className="bg-[#18181c] border border-white/10 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-xs font-mono uppercase text-white font-semibold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
                    <span>Monthly Sales & Profitability Trend ({selectedYear})</span>
                  </h3>

                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white font-mono"
                  >
                    {[2026, 2025, 2024].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="h-60 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="shortMonth" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                      <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} tickFormatter={(val) => `Rs.${val / 1000}k`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#18181c", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }}
                        formatter={(value: any) => [formatPrice(Number(value)), ""]}
                      />
                      <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                      <Bar dataKey="revenue" name="Revenue" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                      {hasCostData && <Bar dataKey="grossProfit" name="Gross Profit" fill="#10B981" radius={[4, 4, 0, 0]} />}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Table */}
              <div className="bg-[#18181c] border border-white/10 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-white/10">
                  <h3 className="text-xs font-mono uppercase text-white font-semibold">
                    12-Month Financial Performance Table
                  </h3>
                </div>

                <div 
                  className="overflow-x-auto overflow-y-auto max-h-[245px]"
                  style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
                >
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="sticky top-0 z-10 bg-[#18181c] border-b border-white/10 text-white/50 uppercase text-[10px] shadow-sm">
                      <tr>
                        <th className="px-5 py-3">Month</th>
                        <th className="px-5 py-3">Units Sold</th>
                        <th className="px-5 py-3">Revenue</th>
                        <th className="px-5 py-3">COGS</th>
                        <th className="px-5 py-3">Gross Profit / Loss</th>
                        <th className="px-5 py-3">Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {monthlyHistory.map((m: any) => {
                        const isLoss = m.grossProfit != null && m.grossProfit < 0;

                        return (
                          <tr key={m.monthIndex} className="hover:bg-white/[0.02]">
                            <td className="px-5 py-3 text-white font-semibold">{m.monthName}</td>
                            <td className="px-5 py-3 text-white/80">{m.unitsSold}</td>
                            <td className="px-5 py-3 text-emerald-400 font-semibold">{formatPrice(m.revenue)}</td>
                            <td className="px-5 py-3 text-rose-400">
                              {hasCostData ? formatPrice(m.cogs) : "—"}
                            </td>
                            <td className="px-5 py-3">
                              {hasCostData ? (
                                <span className={isLoss ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                                  {isLoss ? "Loss: " : ""}
                                  {formatPrice(m.grossProfit)}
                                </span>
                              ) : (
                                <span className="text-white/30">Unavailable</span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-[#D4AF37]">
                              {hasCostData && m.margin != null ? `${m.margin}%` : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
