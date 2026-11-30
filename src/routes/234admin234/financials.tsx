import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { TransactionFormModal } from "@/components/admin/TransactionFormModal";
import { ProductDetailProfitabilityModal } from "@/components/admin/ProductDetailProfitabilityModal";
import { AIBusinessInsightsCard } from "@/components/admin/AIBusinessInsightsCard";
import { AIFinancialAssistantChat } from "@/components/admin/AIFinancialAssistantChat";
import {
  getFinancialSummary,
  deleteFinancialTransaction,
} from "@/lib/financial.functions";
import {
  getProductProfitabilitySummary,
} from "@/lib/product-profitability.functions";
import { exportFinancialReportCSV, exportFinancialReportPDF } from "@/lib/financial.exporter";
import { exportProductProfitabilityCSV, exportProductProfitabilityPDF } from "@/lib/product-profitability.exporter";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Search,
  Trash2,
  Calendar,
  CreditCard,
  PieChart as PieIcon,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  ShoppingBag,
  Receipt,
  Download,
  Award,
  Layers,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Package,
  Eye,
  AlertTriangle,
  ArrowUpDown,
  ArrowRight,
  ChevronDown,
  FileText,
} from "lucide-react";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { AdminFinancialsSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/234admin234/financials")({
  head: () => ({
    meta: [{ title: "Financial & Product Analytics — VAROTY Admin" }],
  }),
  validateSearch: (search: Record<string, unknown>) : { tab?: string } => {
    if (typeof search["tab"] === "string") {
      return { tab: search["tab"] };
    }
    return {};
  },
  component: AdminFinancialsPage,
});

// Color Palette for Dark Luxury Aesthetic
const GOLD_COLOR = "#D4AF37";
const EMERALD_COLOR = "#10B981";
const ROSE_COLOR = "#F43F5E";
const PIE_COLORS = ["#D4AF37", "#F43F5E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#64748B"];

function AdminFinancialsPage() {
  const navigate = useNavigate();
  // Use TanStack Router's typed search params — reactive on every URL change
  const { tab: tabParam } = Route.useSearch();
  const activeTab: "dashboard" | "products" | "assistant" | "transactions" =
    tabParam === "products" || tabParam === "assistant" || tabParam === "transactions" || tabParam === "dashboard"
      ? tabParam
      : "dashboard";

  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [productProfitData, setProductProfitData] = useState<any>(null);
  
  const [dateRange, setDateRange] = useState<string>("this_month");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  
  // Ledger Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  
  // Product Profitability Filters
  const [prodCategoryFilter, setProdCategoryFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [prodSearch, setProdSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<"revenue" | "grossProfit" | "margin" | "unitsSold">("revenue");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const fetchFinancials = async () => {
    try {
      setLoading(true);
      setAuthError(null);
      if (activeTab === "products") {
        const pData = await getProductProfitabilitySummary({
          data: {
            dateRange: dateRange as any,
            startDate: dateRange === "custom" ? customStart : undefined,
            endDate: dateRange === "custom" ? customEnd : undefined,
            category: prodCategoryFilter,
            gender: genderFilter,
            search: prodSearch,
            sortBy,
            sortOrder,
          },
        });
        setProductProfitData(pData);
      } else {
        const data = await getFinancialSummary({
          data: {
            dateRange: dateRange as any,
            startDate: dateRange === "custom" ? customStart : undefined,
            endDate: dateRange === "custom" ? customEnd : undefined,
            selectedYear: selectedYear,
            type: "all",
          },
        });
        setSummaryData(data);
      }
    } catch (err: any) {
      console.error("[fetchFinancials error]:", err);
      const isAuthErr =
        err.message?.includes("401") ||
        err.message?.includes("Unauthorized") ||
        err.message?.includes("Invalid or expired session") ||
        err.message?.includes("Admin session token required") ||
        err.message?.includes("403");

      if (isAuthErr) {
        // Attempt a quick session refresh & 1 retry
        try {
          const { data: refreshed, error: refErr } = await supabase.auth.refreshSession();
          if (!refErr && refreshed?.session) {
            // Retry fetch once with refreshed session
            if (activeTab === "products") {
              const pData = await getProductProfitabilitySummary({
                data: {
                  dateRange: dateRange as any,
                  startDate: dateRange === "custom" ? customStart : undefined,
                  endDate: dateRange === "custom" ? customEnd : undefined,
                  category: prodCategoryFilter,
                  gender: genderFilter,
                  search: prodSearch,
                  sortBy,
                  sortOrder,
                },
              });
              setProductProfitData(pData);
              setAuthError(null);
              return;
            } else {
              const data = await getFinancialSummary({
                data: {
                  dateRange: dateRange as any,
                  startDate: dateRange === "custom" ? customStart : undefined,
                  endDate: dateRange === "custom" ? customEnd : undefined,
                  selectedYear: selectedYear,
                  type: "all",
                },
              });
              setSummaryData(data);
              setAuthError(null);
              return;
            }
          }
        } catch (retryErr) {
          console.warn("[fetchFinancials] Session refresh retry failed:", retryErr);
        }

        setAuthError("Your admin session has expired or is unauthorized.");
        toast.error("Admin session expired. Please sign in again.");
        setTimeout(() => {
          navigate({ to: "/234admin234/login" });
        }, 1500);
        return;
      }

      toast.error(err.message || "Failed to load financial records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancials();
  }, [dateRange, selectedYear, activeTab, prodCategoryFilter, genderFilter, sortBy, sortOrder]);

  if (loading) {
    return <AdminFinancialsSkeleton />;
  }

  const handleApplyCustomDates = () => {
    if (!customStart) {
      toast.error("Please select a start date");
      return;
    }
    fetchFinancials();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete transaction "${name}"?`)) return;

    setDeletingId(id);
    try {
      await deleteFinancialTransaction({ data: id });
      toast.success("Transaction deleted");
      fetchFinancials();
    } catch (err: any) {
      if (err.message?.includes("401") || err.message?.includes("expired")) {
        toast.error("Admin session expired. Please sign in again.");
        navigate({ to: "/234admin234/login" });
        return;
      }
      toast.error(err.message || "Failed to delete transaction");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    setExportMenuOpen(false);
    if (activeTab === "products") {
      if (!productProfitData) return;
      exportProductProfitabilityCSV({
        dateRange,
        summary: productProfitData.summary,
        products: productProfitData.products || [],
      });
      toast.success("Product Profitability CSV downloaded");
    } else {
      if (!summaryData) return;
      exportFinancialReportCSV({
        dateRange,
        summary: summaryData.summary,
        monthlyBreakdown: summaryData.monthlyBreakdown || [],
        expenseBreakdown: summaryData.expenseBreakdown || [],
      });
      toast.success("Financial report CSV downloaded");
    }
  };

  const handleExportPDF = () => {
    setExportMenuOpen(false);
    if (activeTab === "products") {
      if (!productProfitData) return;
      exportProductProfitabilityPDF({
        dateRange,
        summary: productProfitData.summary,
        products: productProfitData.products || [],
      });
      toast.success("Product Profitability PDF downloaded");
    } else {
      if (!summaryData) return;
      exportFinancialReportPDF({
        dateRange,
        summary: summaryData.summary,
        monthlyBreakdown: summaryData.monthlyBreakdown || [],
        expenseBreakdown: summaryData.expenseBreakdown || [],
      });
      toast.success("Financial report PDF downloaded");
    }
  };

  const summary = summaryData?.summary || {
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
    profitMargin: 0,
    orderRevenue: 0,
    manualIncome: 0,
    manualExpense: 0,
    totalOrdersCount: 0,
    deliveredOrdersCount: 0,
    aov: 0,
    revenueChangePct: 0,
    expenseChangePct: 0,
    profitChangePct: 0,
    ordersChangePct: 0,
    aovChangePct: 0,
  };

  const monthlyBreakdown = summaryData?.monthlyBreakdown || [];
  const incomeBreakdown = summaryData?.incomeBreakdown || [];
  const expenseBreakdown = summaryData?.expenseBreakdown || [];
  const topExpenseCategories = summaryData?.topExpenseCategories || [];
  const highlights = summaryData?.highlights || {};
  const availableYears = summaryData?.availableYears || [new Date().getFullYear()];
  const yoyComparison = summaryData?.yoyComparison || null;
  const hasYoYData = summaryData?.hasYoYData || false;
  const categories = summaryData?.categories || [];
  const allTransactions = summaryData?.allTransactions || [];

  // Product Profitability Data
  const prodSummary = productProfitData?.summary || {
    totalProductRevenue: 0,
    totalCOGS: 0,
    totalGrossProfit: 0,
    avgGrossMargin: 0,
    missingCostCount: 0,
  };
  const productList = productProfitData?.products || [];
  const prodHighlights = productProfitData?.highlights || {};
  const prodCategoryBreakdown = productProfitData?.categoryBreakdown || [];

  // Filter transactions for ledger
  const filteredTransactions = allTransactions.filter((t: any) => {
    const matchesSearch =
      !searchQuery ||
      t.categoryName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reference_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(t.amount).includes(searchQuery);

    const matchesType = typeFilter === "all" || t.type === typeFilter;
    const matchesCat = categoryFilter === "all" || t.category_id === categoryFilter;

    return matchesSearch && matchesType && matchesCat;
  });

  const renderChangeBadge = (pct: number | null, inverse = false) => {
    if (pct == null || isNaN(pct)) return null;
    const isPositive = pct >= 0;
    const isGood = inverse ? !isPositive : isPositive;

    return (
      <span
        className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
          isGood
            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
            : "bg-rose-500/10 text-rose-400 border-rose-500/30"
        }`}
      >
        {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        <span>{Math.abs(pct).toFixed(1)}% vs prev</span>
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Financial & Product Analytics"
        subtitle="Revenue, Expenses, COGS & Product Profitability"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchFinancials}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
              title="Refresh Analytics"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#D4AF37]" : ""}`} />
            </button>

            <Link
              to="/234admin234/forecasting"
              className="px-3.5 py-2.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] font-medium text-xs flex items-center gap-2 hover:bg-[#D4AF37]/20 transition-all shadow-[0_0_15px_rgba(212,175,55,0.1)]"
            >
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Forecasting</span>
            </Link>

            {/* Export Dropdown */}
            <div className="relative">
              <div className="flex items-center rounded-xl overflow-hidden border border-white/10">
                {/* Primary export button */}
                <button
                  onClick={handleExportCSV}
                  disabled={loading}
                  className="px-3.5 py-2.5 bg-white/5 text-white font-medium text-xs flex items-center gap-2 hover:bg-white/10 transition-all"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
                {/* Chevron toggle */}
                <button
                  onClick={() => setExportMenuOpen((v) => !v)}
                  disabled={loading}
                  className="px-2 py-2.5 bg-white/5 border-l border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                  title="More export options"
                >
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exportMenuOpen ? "rotate-180" : ""}`} />
                </button>
              </div>

              {/* Dropdown panel */}
              {exportMenuOpen && (
                <>
                  {/* Click-away backdrop */}
                  <div className="fixed inset-0 z-40" onClick={() => setExportMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1.5 z-50 bg-[#131316] border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[160px] animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="px-3 py-2 border-b border-white/5">
                      <span className="text-[9px] font-mono uppercase text-white/40 tracking-wider">Export Report As</span>
                    </div>
                    <button
                      onClick={handleExportCSV}
                      disabled={loading}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Download CSV</span>
                    </button>
                    <button
                      onClick={handleExportPDF}
                      disabled={loading}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-rose-400" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase flex items-center gap-2 hover:opacity-90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>
        }
      />



      <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Period Selector Bar */}
        {activeTab !== "assistant" && (
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-xs font-mono uppercase tracking-wider text-white/60">Financial Period:</span>
              </div>

              <div className="relative">
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="bg-[#1c1c21] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer font-medium [&>option]:text-black [&>option]:bg-white"
                >
                  <option value="this_month" className="text-black bg-white">This Month</option>
                  <option value="this_year" className="text-black bg-white">This Year</option>
                  <option value="all" className="text-black bg-white">All Time</option>
                  <option value="custom" className="text-black bg-white">Custom Range</option>
                </select>
              </div>
            </div>

            {dateRange === "custom" && (
              <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/10">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white font-mono"
                />
                <span className="text-xs text-white/40">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white font-mono"
                />
                <button
                  onClick={handleApplyCustomDates}
                  className="px-3 py-1 bg-[#D4AF37] text-black font-semibold text-xs rounded-lg uppercase transition-opacity hover:opacity-90"
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 1: FINANCIAL OVERVIEW DASHBOARD */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* AI Business Insights Card */}
            <AIBusinessInsightsCard
              dateRange={dateRange}
              startDate={dateRange === "custom" ? customStart : undefined}
              endDate={dateRange === "custom" ? customEnd : undefined}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">Total Revenue</span>
                <p className="text-xl font-mono font-bold text-white">{formatPrice(summary.totalIncome)}</p>
                {renderChangeBadge(summary.revenueChangePct)}
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">Total Expenses</span>
                <p className="text-xl font-mono font-bold text-white">{formatPrice(summary.totalExpense)}</p>
                {renderChangeBadge(summary.expenseChangePct, true)}
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">
                  {summary.netProfit >= 0 ? "Net Profit" : "Net Loss"}
                </span>
                <p className={`text-xl font-mono font-bold ${summary.netProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {formatPrice(Math.abs(summary.netProfit))}
                </p>
                {renderChangeBadge(summary.profitChangePct)}
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">Profit Margin</span>
                <p className="text-xl font-mono font-bold text-[#D4AF37]">{summary.profitMargin.toFixed(1)}%</p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">Total Orders</span>
                <p className="text-xl font-mono font-bold text-white">{summary.totalOrdersCount}</p>
                {renderChangeBadge(summary.ordersChangePct)}
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase text-white/50">Avg Order Value</span>
                <p className="text-xl font-mono font-bold text-white">{formatPrice(summary.aov)}</p>
                {renderChangeBadge(summary.aovChangePct)}
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#D4AF37]" />
                    <span>Revenue vs Expenses</span>
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/50 border border-white/10 uppercase">
                    {dateRange.replace("_", " ")}
                  </span>
                </div>
                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="shortMonth" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} interval={monthlyBreakdown.length > 20 ? "preserveStartEnd" : 0} />
                      <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} tickFormatter={(val) => `Rs.${val / 1000}k`} />
                      <Tooltip contentStyle={{ backgroundColor: "#18181c", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }} formatter={(value: any) => [formatPrice(Number(value)), ""]} labelFormatter={(_, items) => items?.[0]?.payload?.monthName || ""} />
                      <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                      <Bar dataKey="revenue" name="Revenue" fill={GOLD_COLOR} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expenses" name="Expenses" fill={ROSE_COLOR} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>Profit & Loss Trend</span>
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/50 border border-white/10 uppercase">
                    {dateRange.replace("_", " ")}
                  </span>
                </div>
                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="shortMonth" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} interval={monthlyBreakdown.length > 20 ? "preserveStartEnd" : 0} />
                      <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} tickFormatter={(val) => `Rs.${val / 1000}k`} />
                      <Tooltip contentStyle={{ backgroundColor: "#18181c", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }} formatter={(value: any) => [formatPrice(Number(value)), "Net Profit/Loss"]} labelFormatter={(_, items) => items?.[0]?.payload?.monthName || ""} />
                      <Bar dataKey="profit" name="Net Profit/Loss">
                        {monthlyBreakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? EMERALD_COLOR : ROSE_COLOR} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 2: PRODUCT PROFITABILITY & COGS (PHASE 3) */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === "products" && (
          <div className="space-y-8">
            {/* Product Profitability Toolbar */}
            <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Gender Filter */}
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] [&>option]:text-black [&>option]:bg-white"
                >
                  <option value="all" className="text-black bg-white">All Genders</option>
                  <option value="unisex" className="text-black bg-white">Unisex</option>
                  <option value="men" className="text-black bg-white">Men</option>
                  <option value="women" className="text-black bg-white">Women</option>
                </select>

                {/* Sort By Selector */}
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] [&>option]:text-black [&>option]:bg-white"
                  >
                    <option value="revenue" className="text-black bg-white">Sort by Revenue</option>
                    <option value="grossProfit" className="text-black bg-white">Sort by Gross Profit</option>
                    <option value="margin" className="text-black bg-white">Sort by Gross Margin</option>
                    <option value="unitsSold" className="text-black bg-white">Sort by Units Sold</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white font-mono text-xs"
                    title="Toggle Sort Direction"
                  >
                    {sortOrder.toUpperCase()}
                  </button>
                </div>
              </div>

              {/* Product Search */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search product..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {/* 4 COGS & Product Profitability KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-2">
                <span className="text-xs font-mono uppercase text-white/50">Total Product Revenue</span>
                <p className="text-2xl font-mono font-bold text-white">{formatPrice(prodSummary.totalProductRevenue)}</p>
                <p className="text-[11px] text-white/40">From non-cancelled order sales</p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-2">
                <span className="text-xs font-mono uppercase text-white/50">Total Product COGS</span>
                <p className="text-2xl font-mono font-bold text-rose-400">{formatPrice(prodSummary.totalCOGS)}</p>
                {prodSummary.missingCostCount > 0 && (
                  <p className="text-[11px] text-amber-400 font-mono">
                    ⚠️ {prodSummary.missingCostCount} products missing cost price
                  </p>
                )}
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-2">
                <span className="text-xs font-mono uppercase text-white/50">
                  {prodSummary.totalGrossProfit >= 0 ? "Total Gross Profit" : "Total Gross Loss"}
                </span>
                <p className={`text-2xl font-mono font-bold ${prodSummary.totalGrossProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {formatPrice(Math.abs(prodSummary.totalGrossProfit))}
                </p>
                <p className="text-[11px] text-white/40">Revenue minus COGS</p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-2">
                <span className="text-xs font-mono uppercase text-white/50">Average Gross Margin</span>
                <p className="text-2xl font-mono font-bold text-[#D4AF37]">{prodSummary.avgGrossMargin.toFixed(1)}%</p>
                <p className="text-[11px] text-white/40">Gross profit / Product Revenue</p>
              </div>
            </div>

            {/* Product Performance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#131316] border border-white/10 rounded-xl p-4">
                <span className="text-[10px] font-mono text-white/40 uppercase">Highest Revenue</span>
                <p className="text-sm font-bold text-white mt-1 truncate">
                  {prodHighlights.highestRevenueProduct?.productName || "N/A"}
                </p>
                <p className="text-xs font-mono text-emerald-400">
                  {prodHighlights.highestRevenueProduct ? formatPrice(prodHighlights.highestRevenueProduct.revenue) : "—"}
                </p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-xl p-4">
                <span className="text-[10px] font-mono text-white/40 uppercase">Highest Gross Profit</span>
                <p className="text-sm font-bold text-white mt-1 truncate">
                  {prodHighlights.highestGrossProfitProduct?.productName || "N/A"}
                </p>
                <p className="text-xs font-mono text-emerald-400">
                  {prodHighlights.highestGrossProfitProduct ? formatPrice(prodHighlights.highestGrossProfitProduct.grossProfit) : "—"}
                </p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-xl p-4">
                <span className="text-[10px] font-mono text-white/40 uppercase">Highest Gross Margin</span>
                <p className="text-sm font-bold text-white mt-1 truncate">
                  {prodHighlights.highestMarginProduct?.productName || "N/A"}
                </p>
                <p className="text-xs font-mono text-[#D4AF37]">
                  {prodHighlights.highestMarginProduct?.grossMargin != null ? `${prodHighlights.highestMarginProduct.grossMargin.toFixed(1)}%` : "—"}
                </p>
              </div>

              <div className="bg-[#131316] border border-white/10 rounded-xl p-4">
                <span className="text-[10px] font-mono text-white/40 uppercase">Most Units Sold</span>
                <p className="text-sm font-bold text-white mt-1 truncate">
                  {prodHighlights.mostSoldProduct?.productName || "N/A"}
                </p>
                <p className="text-xs font-mono text-blue-400">
                  {prodHighlights.mostSoldProduct ? `${prodHighlights.mostSoldProduct.unitsSold} units` : "—"}
                </p>
              </div>
            </div>

            {/* Product Profitability Table */}
            <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.01]">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#D4AF37]" />
                    <span>Product Profitability & COGS Ledger</span>
                  </h3>
                  <p className="text-xs text-white/40">Realized revenue, COGS, gross profit & margin per product</p>
                </div>
                <span className="text-xs font-mono text-[#D4AF37]">{productList.length} Products Analyzed</span>
              </div>

              {loading ? (
                <div className="py-24 text-center text-white/40 font-mono text-xs">
                  Loading product profitability ledger...
                </div>
              ) : productList.length === 0 ? (
                <div className="py-20 text-center text-white/30 text-xs">No products match the selected criteria</div>
              ) : (
                <div
                  className="overflow-x-auto overflow-y-auto max-h-[320px]"
                  style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
                >
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-[#131316] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider shadow-sm">
                      <tr>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Category / Gender</th>
                        <th className="px-6 py-4">Base Price</th>
                        <th className="px-6 py-4">Cost Price</th>
                        <th className="px-6 py-4">Units Sold</th>
                        <th className="px-6 py-4">Revenue</th>
                        <th className="px-6 py-4">COGS</th>
                        <th className="px-6 py-4">Gross Profit / Loss</th>
                        <th className="px-6 py-4">Gross Margin</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {productList.map((p: any) => {
                        const hasCost = p.hasCostData;
                        const isLoss = p.isGrossLoss;

                        return (
                          <tr key={p.productId} className="hover:bg-white/[0.02] transition-colors">
                            {/* Product Name & Image */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                {p.imageUrl ? (
                                  <img src={p.imageUrl} alt={p.productName} className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0" />
                                ) : (
                                  <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/30 shrink-0">
                                    <Package className="w-4 h-4" />
                                  </div>
                                )}
                                <div>
                                  <span className="font-semibold text-white block truncate max-w-[180px]">{p.productName}</span>
                                  <span className="text-[10px] text-white/40 font-mono">{p.slug}</span>
                                </div>
                              </div>
                            </td>

                            {/* Category / Gender */}
                            <td className="px-6 py-4 font-mono text-white/70">
                              <span className="uppercase text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10">
                                {p.gender} · {p.category}
                              </span>
                            </td>

                            {/* Base Price */}
                            <td className="px-6 py-4 font-mono text-white/80">{formatPrice(p.sellingPrice)}</td>

                            {/* Cost Price */}
                            <td className="px-6 py-4 font-mono">
                              {hasCost ? (
                                <span className="text-rose-400">{formatPrice(p.costPrice)}</span>
                              ) : (
                                <span className="text-amber-400/80 text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                  Cost Unavailable
                                </span>
                              )}
                            </td>

                            {/* Units Sold */}
                            <td className="px-6 py-4 font-mono text-white font-bold">{p.unitsSold}</td>

                            {/* Revenue */}
                            <td className="px-6 py-4 font-mono text-emerald-400 font-semibold">{formatPrice(p.revenue)}</td>

                            {/* COGS */}
                            <td className="px-6 py-4 font-mono text-rose-400">
                              {hasCost ? formatPrice(p.cogs) : "—"}
                            </td>

                            {/* Gross Profit / Loss */}
                            <td className="px-6 py-4 font-mono font-bold">
                              {hasCost ? (
                                <span className={isLoss ? "text-rose-400" : "text-emerald-400"}>
                                  {isLoss ? "Loss: " : ""}
                                  {formatPrice(Math.abs(p.grossProfit))}
                                </span>
                              ) : (
                                <span className="text-white/30">—</span>
                              )}
                            </td>

                            {/* Gross Margin */}
                            <td className="px-6 py-4 font-mono font-semibold">
                              {hasCost && p.grossMargin != null ? (
                                <span className={isLoss ? "text-rose-400" : "text-[#D4AF37]"}>
                                  {p.grossMargin.toFixed(1)}%
                                </span>
                              ) : (
                                <span className="text-white/30">—</span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => setSelectedProductId(p.productId)}
                                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-mono flex items-center gap-1.5 ml-auto border border-white/10 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>Details</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 3: AI FINANCIAL ASSISTANT (PHASE 4) */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === "assistant" && (
          <div className="max-w-3xl mx-auto w-full">
            <AIFinancialAssistantChat />
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 4: MANUAL TRANSACTION LEDGER (PHASE 1) */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === "transactions" && (
          <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl space-y-4">
            <div className="p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-white/[0.01]">
              <div>
                <h3 className="text-sm font-semibold text-white">Financial Transaction Ledger</h3>
                <p className="text-xs text-white/40">Audited ledger entries and manual expense recordings</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-[#1a1a1e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] [&>option]:bg-[#1a1a1e] [&>option]:text-white"
                >
                  <option value="all">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-[#1a1a1e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] [&>option]:bg-[#1a1a1e] [&>option]:text-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type})
                    </option>
                  ))}
                </select>

                <div className="relative w-48 sm:w-64">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>

            {authError ? (
              <div className="py-20 text-center space-y-4 px-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-white">Administrator Session Required</h4>
                  <p className="text-xs text-white/50 max-w-md mx-auto">
                    Your administrative session has expired or requires re-authentication. Please sign in to access the financial transaction ledger.
                  </p>
                </div>
                <button
                  onClick={() => navigate({ to: "/234admin234/login" })}
                  className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-black text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Sign In to Admin Portal</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            ) : loading ? (
              <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
                <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
                <p className="text-xs font-mono">Loading transactions...</p>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <Receipt className="w-8 h-8 text-white/20 mx-auto" />
                <p className="text-xs text-white/50 font-mono">No matching financial transactions found</p>
              </div>
            ) : (
              <div>
                {/* Fixed header */}
                <table className="w-full text-left text-xs table-fixed">
                  <colgroup>
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "18%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "24%" }} />
                    <col style={{ width: "7%" }} />
                  </colgroup>
                  <thead className="bg-white/[0.02] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Method</th>
                      <th className="px-6 py-4">Ref / Notes</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                </table>
                {/* Scrollable body — fixed to 7 rows height (~372px), no horizontal scroll */}
                <div className="overflow-y-auto overflow-x-hidden scrollbar-gold" style={{ maxHeight: "372px" }}>
                  <table className="w-full text-left text-xs table-fixed">
                    <colgroup>
                      <col style={{ width: "13%" }} />
                      <col style={{ width: "10%" }} />
                      <col style={{ width: "18%" }} />
                      <col style={{ width: "14%" }} />
                      <col style={{ width: "14%" }} />
                      <col style={{ width: "24%" }} />
                      <col style={{ width: "7%" }} />
                    </colgroup>
                    <tbody className="divide-y divide-white/5">
                      {filteredTransactions.map((t: any) => {
                        const isIncome = t.type === "income";
                        return (
                          <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 py-4 font-mono text-white/70">
                              {t.transaction_date ? new Date(t.transaction_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "-"}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase border ${isIncome ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"}`}>
                                {isIncome ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                <span>{t.type}</span>
                              </span>
                            </td>
                            <td className="px-6 py-4 font-mono font-medium text-white">{t.categoryName}</td>
                            <td className="px-6 py-4 font-mono font-semibold text-sm">
                              <span className={isIncome ? "text-emerald-400" : "text-rose-400"}>
                                {isIncome ? "+" : "-"}{formatPrice(t.amount)}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-mono text-white/70 uppercase text-[11px]">{t.payment_method?.replace("_", " ")}</td>
                            <td className="px-6 py-4 text-white/60">
                              <div className="max-w-xs truncate">
                                {t.reference_id && <span className="font-mono text-white/80 mr-2">#{t.reference_id}</span>}
                                {t.notes && <span className="text-white/40">{t.notes}</span>}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button onClick={() => handleDelete(t.id, t.categoryName)} disabled={deletingId === t.id} className="p-2 rounded-lg text-white/40 hover:text-rose-400 transition-colors">
                                {deletingId === t.id ? <Loader2 className="w-4 h-4 animate-spin text-rose-400" /> : <Trash2 className="w-4 h-4" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Record Transaction Form Modal */}
      <TransactionFormModal
        isOpen={isModalOpen}
        categories={categories}
        onClose={() => setIsModalOpen(false)}
        onSaved={fetchFinancials}
      />

      {/* Product Detail Profitability Modal */}
      <ProductDetailProfitabilityModal
        isOpen={Boolean(selectedProductId)}
        productId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
      />
    </div>
  );
}
