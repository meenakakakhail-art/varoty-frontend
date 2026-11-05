import { useState, useMemo } from "react";
import {
  TrendingUp,
  FileSpreadsheet,
  FileText,
  Calendar,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type TimeframeOption = "weekly" | "monthly" | "yearly";
export type MetricFilterOption = "all" | "revenue" | "profit" | "loss";

export interface TrajectoryDataPoint {
  date: string;
  label: string;
  fullDate: string;
  revenue: number;
  profit: number;
  loss: number;
  orders: number;
  avgOrderValue: number;
}

interface RevenueTrajectoryChartProps {
  last7Days?: TrajectoryDataPoint[];
  last30Days?: TrajectoryDataPoint[];
  last12Months?: TrajectoryDataPoint[];
}

export function RevenueTrajectoryChart({
  last7Days = [],
  last30Days = [],
  last12Months = [],
}: RevenueTrajectoryChartProps) {
  const [timeframe, setTimeframe] = useState<TimeframeOption>("weekly");
  const [metricFilter, setMetricFilter] = useState<MetricFilterOption>("all");
  const [downloading, setDownloading] = useState(false);

  // Select dataset based on active timeframe
  const activeData = useMemo<TrajectoryDataPoint[]>(() => {
    switch (timeframe) {
      case "monthly":
        return last30Days.length > 0 ? last30Days : [];
      case "yearly":
        return last12Months.length > 0 ? last12Months : [];
      case "weekly":
      default:
        return last7Days.length > 0 ? last7Days : [];
    }
  }, [timeframe, last7Days, last30Days, last12Months]);

  // Aggregate stats for current timeframe
  const periodStats = useMemo(() => {
    const totalRev = activeData.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0);
    const totalProf = activeData.reduce((sum, item) => sum + (Number(item.profit) || 0), 0);
    const totalLs = activeData.reduce((sum, item) => sum + (Number(item.loss) || 0), 0);
    const totalOrd = activeData.reduce((sum, item) => sum + (Number(item.orders) || 0), 0);
    const aov = totalOrd > 0 ? Math.round(totalRev / totalOrd) : 0;
    const profitMargin = totalRev > 0 ? Math.round((totalProf / totalRev) * 100) : 0;

    let peakItem: TrajectoryDataPoint | null = null;
    activeData.forEach((item: TrajectoryDataPoint) => {
      if (!peakItem || item.revenue > peakItem.revenue) {
        peakItem = item;
      }
    });

    const typedPeak = peakItem as TrajectoryDataPoint | null;

    return {
      totalRevenue: totalRev,
      totalProfit: totalProf,
      totalLoss: totalLs,
      totalOrders: totalOrd,
      avgOrderValue: aov,
      profitMargin,
      peakDate: typedPeak?.fullDate || typedPeak?.label || "N/A",
      peakRevenue: typedPeak?.revenue || 0,
    };
  }, [activeData]);

  // Custom Dark Luxury Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint: TrajectoryDataPoint = payload[0].payload;
      return (
        <div className="bg-[#131316]/95 backdrop-blur-md border border-[#D4AF37]/30 rounded-xl p-3.5 shadow-[0_10px_30px_rgba(0,0,0,0.8)] space-y-2.5 min-w-[210px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <span className="text-[11px] font-mono text-white/60">
              {dataPoint.fullDate || label}
            </span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
              {timeframe}
            </span>
          </div>

          <div className="space-y-1.5">
            {/* Revenue */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-white/70">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                <span>Revenue:</span>
              </span>
              <span className="font-mono font-bold text-[#D4AF37]">
                {formatPrice(dataPoint.revenue)}
              </span>
            </div>

            {/* Profit */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-white/70">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>Profit:</span>
              </span>
              <span className="font-mono font-bold text-[#10B981]">
                {formatPrice(dataPoint.profit || 0)}
              </span>
            </div>

            {/* Loss */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-white/70">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
                <span>Loss:</span>
              </span>
              <span className="font-mono font-bold text-[#F43F5E]">
                {formatPrice(dataPoint.loss || 0)}
              </span>
            </div>

            {/* Orders */}
            <div className="flex items-center justify-between text-[11px] text-white/40 pt-1.5 border-t border-white/5">
              <span>Orders Placed:</span>
              <span className="font-mono text-white/80">
                {dataPoint.orders} {dataPoint.orders === 1 ? "order" : "orders"}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Download CSV Handler
  const handleDownloadCSV = () => {
    try {
      if (!activeData || activeData.length === 0) {
        toast.error("No data available to export");
        return;
      }

      const headers = [
        "Period / Label",
        "Full Date",
        "Revenue (PKR)",
        "Profit (PKR)",
        "Loss (PKR)",
        "Orders Placed",
        "Avg Order Value (PKR)",
      ];

      const rows = activeData.map((d) => [
        `"${d.label}"`,
        `"${d.fullDate}"`,
        d.revenue,
        d.profit || 0,
        d.loss || 0,
        d.orders,
        d.avgOrderValue,
      ]);

      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      const timestamp = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `varoty-revenue-profit-loss-${timeframe}-${timestamp}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Exported ${timeframe} financial track as CSV`);
    } catch (err) {
      console.error("Failed to generate CSV:", err);
      toast.error("Failed to download CSV");
    }
  };

  // Download PDF Handler
  const handleDownloadPDF = () => {
    try {
      setDownloading(true);
      if (!activeData || activeData.length === 0) {
        toast.error("No data available to export");
        setDownloading(false);
        return;
      }

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const primaryColor: [number, number, number] = [212, 175, 55]; // Gold #D4AF37
      const darkBg: [number, number, number] = [15, 15, 18];
      const textMuted: [number, number, number] = [150, 150, 150];

      // Document Background Accent Header
      doc.setFillColor(...darkBg);
      doc.rect(0, 0, 210, 45, "F");

      // Brand Title
      doc.setTextColor(...primaryColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("VAROTY", 14, 18);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("HAUTE PARFUMERIE • REVENUE, PROFIT & LOSS REPORT", 14, 25);

      // Report Sub-info
      const timeframeTitle =
        timeframe === "weekly" ? "Weekly Track (Last 7 Days)" :
          timeframe === "monthly" ? "Monthly Track (Last 30 Days)" :
            "Yearly Track (Last 12 Months)";

      doc.setTextColor(...textMuted);
      doc.setFontSize(9);
      doc.text(`Generated on: ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}`, 14, 34);
      doc.text(`Report Period: ${timeframeTitle}`, 14, 39);

      // Summary Key Performance Indicators Box
      const startY = 52;
      doc.setDrawColor(220, 220, 220);
      doc.setFillColor(248, 248, 250);
      doc.roundedRect(14, startY, 182, 26, 3, 3, "FD");

      doc.setFontSize(8.5);
      doc.setTextColor(100, 100, 100);
      doc.text("GROSS REVENUE", 20, startY + 8);
      doc.text("NET PROFIT", 65, startY + 8);
      doc.text("RECORDED LOSS", 110, startY + 8);
      doc.text("MARGIN & ORDERS", 155, startY + 8);

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(20, 20, 20);
      doc.text(`PKR ${periodStats.totalRevenue.toLocaleString()}`, 20, startY + 18);
      doc.setTextColor(16, 185, 129); // Green
      doc.text(`PKR ${periodStats.totalProfit.toLocaleString()}`, 65, startY + 18);
      doc.setTextColor(244, 63, 94); // Red
      doc.text(`PKR ${periodStats.totalLoss.toLocaleString()}`, 110, startY + 18);
      doc.setTextColor(20, 20, 20);
      doc.text(`${periodStats.profitMargin}% • ${periodStats.totalOrders} ord`, 155, startY + 18);

      // Data Table
      const tableHeaders = [["Timeline", "Period Date", "Revenue", "Profit", "Loss", "Orders", "AOV"]];
      const tableData = activeData.map((d) => [
        d.label,
        d.fullDate,
        `PKR ${d.revenue.toLocaleString()}`,
        `PKR ${(d.profit || 0).toLocaleString()}`,
        `PKR ${(d.loss || 0).toLocaleString()}`,
        d.orders.toString(),
        `PKR ${d.avgOrderValue.toLocaleString()}`,
      ]);

      autoTable(doc, {
        head: tableHeaders,
        body: tableData,
        startY: startY + 34,
        theme: "striped",
        headStyles: {
          fillColor: [20, 20, 24],
          textColor: [212, 175, 55],
          fontStyle: "bold",
          fontSize: 8.5,
          halign: "left",
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [40, 40, 40],
        },
        alternateRowStyles: {
          fillColor: [250, 250, 252],
        },
        columnStyles: {
          2: { halign: "right", fontStyle: "bold" },
          3: { halign: "right", textColor: [16, 150, 100] },
          4: { halign: "right", textColor: [200, 40, 60] },
          5: { halign: "center" },
          6: { halign: "right" },
        },
        margin: { left: 14, right: 14 },
      });

      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          "VAROTY Confidential — Proprietary Executive Analytics • Automated Financial System Report",
          14,
          288
        );
        doc.text(`Page ${i} of ${pageCount}`, 190, 288, { align: "right" });
      }

      const timestamp = new Date().toISOString().split("T")[0];
      doc.save(`varoty-financial-report-${timeframe}-${timestamp}.pdf`);
      toast.success(`Downloaded ${timeframe} executive financial report`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      toast.error("Failed to generate PDF report");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-6 shadow-xl">
      {/* Top Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
              Revenue, Profit & Loss Track
            </h3>
          </div>
          <p className="text-xs text-white/50">
            {timeframe === "weekly" && "Performance trajectory across the last 7 calendar days"}
            {timeframe === "monthly" && "Daily financial trajectory across the last 30 calendar days"}
            {timeframe === "yearly" && "Comprehensive trajectory breakdown over the past 12 calendar months"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Dropdown */}
          <div className="relative">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as TimeframeOption)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-xl bg-white/5 border border-white/15 text-white/80 hover:border-[#D4AF37]/50 text-xs font-mono transition-colors cursor-pointer focus:outline-none focus:border-[#D4AF37]/60"
            >
              <option value="weekly" className="bg-[#131316] text-white">Weekly</option>
              <option value="monthly" className="bg-[#131316] text-white">Monthly</option>
              <option value="yearly" className="bg-[#131316] text-white">Yearly</option>
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#D4AF37]/70 text-[10px]">▾</span>
          </div>

          {/* Metric Filter Dropdown */}
          <div className="relative">
            <select
              value={metricFilter}
              onChange={(e) => setMetricFilter(e.target.value as MetricFilterOption)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-xl bg-white/5 border border-white/15 text-white/80 hover:border-white/30 text-xs font-mono transition-colors cursor-pointer focus:outline-none focus:border-white/40"
            >
              <option value="all" className="bg-[#131316] text-white">All</option>
              <option value="revenue" className="bg-[#131316] text-[#D4AF37]">Revenue</option>
              <option value="profit" className="bg-[#131316] text-emerald-400">Profit</option>
              <option value="loss" className="bg-[#131316] text-rose-400">Loss</option>
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-white/40 text-[10px]">▾</span>
          </div>

          {/* Export Actions (CSV & PDF) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 text-white/80 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors"
              title="Download CSV Spreadsheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 text-white/80 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors disabled:opacity-50"
              title="Download Official PDF Report"
            >
              <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Gross Revenue */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono uppercase text-white/40">Gross Revenue</p>
            <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
          </div>
          <p className="text-sm sm:text-base font-mono font-bold text-[#D4AF37]">
            {formatPrice(periodStats.totalRevenue)}
          </p>
        </div>

        {/* Net Profit */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono uppercase text-white/40">Net Profit</p>
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          </div>
          <p className="text-sm sm:text-base font-mono font-bold text-[#10B981]">
            {formatPrice(periodStats.totalProfit)}
          </p>
        </div>

        {/* Recorded Loss */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono uppercase text-white/40">Recorded Loss</p>
            <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
          </div>
          <p className="text-sm sm:text-base font-mono font-bold text-[#F43F5E]">
            {formatPrice(periodStats.totalLoss)}
          </p>
        </div>

        {/* Margin & Volume */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
          <p className="text-[10px] font-mono uppercase text-white/40">Margin & Orders</p>
          <p className="text-xs sm:text-sm font-mono font-semibold text-white truncate">
            <span className="text-emerald-400">{periodStats.profitMargin}% Margin</span> • {periodStats.totalOrders} ord
          </p>
        </div>
      </div>

      {/* Interactive Recharts Area Graph */}
      <div className="h-64 sm:h-72 w-full pt-2">
        {activeData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activeData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                {/* Revenue Gold Gradient */}
                <linearGradient id="revenueGoldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
                </linearGradient>

                {/* Profit Green Gradient */}
                <linearGradient id="profitGreenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>

                {/* Loss Rose Gradient */}
                <linearGradient id="lossRoseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="rgba(255,255,255,0.3)"
                tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "monospace" }}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                tickLine={false}
                interval={timeframe === "monthly" ? 4 : 0}
              />
              <YAxis
                stroke="rgba(255,255,255,0.3)"
                tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "monospace" }}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                tickLine={false}
                tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Area 1: Revenue (Gold) */}
              {(metricFilter === "all" || metricFilter === "revenue") && (
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Gross Revenue"
                  stroke="#D4AF37"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGoldGradient)"
                  dot={{ r: timeframe === "yearly" || timeframe === "weekly" ? 3 : 2, fill: "#D4AF37", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#FFF", stroke: "#D4AF37", strokeWidth: 2 }}
                />
              )}

              {/* Area 2: Profit (Green) */}
              {(metricFilter === "all" || metricFilter === "profit") && (
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Net Profit"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#profitGreenGradient)"
                  dot={{ r: timeframe === "yearly" || timeframe === "weekly" ? 3 : 2, fill: "#10B981", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#FFF", stroke: "#10B981", strokeWidth: 2 }}
                />
              )}

              {/* Area 3: Loss (Rose) */}
              {(metricFilter === "all" || metricFilter === "loss") && (
                <Area
                  type="monotone"
                  dataKey="loss"
                  name="Recorded Loss"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#lossRoseGradient)"
                  dot={{ r: timeframe === "yearly" || timeframe === "weekly" ? 3 : 2, fill: "#F43F5E", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#FFF", stroke: "#F43F5E", strokeWidth: 2 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-white/30 text-xs font-mono space-y-2">
            <Calendar className="w-6 h-6 text-white/20" />
            <p>No financial data recorded yet for the selected period</p>
          </div>
        )}
      </div>

      {/* Real-time Footer & Legend Indicators */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-white/40 pt-3 border-t border-white/5 gap-2.5">
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 text-white/80">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
            <span>Revenue</span>
          </span>
          <span className="flex items-center gap-1.5 text-white/80">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span>Profit (~62%)</span>
          </span>
          <span className="flex items-center gap-1.5 text-white/80">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
            <span>Loss / Reductions</span>
          </span>
        </div>

        <span className="font-mono text-[#D4AF37]/80 text-[11px] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Real-time database financial sync</span>
        </span>
      </div>
    </div>
  );
}
