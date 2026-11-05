import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminAuth } from "@/integrations/supabase/auth-middleware";

// Helper to get server-side Supabase client with admin context
async function getSupabase() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const TransactionFilterSchema = z.object({
  type: z.enum(["all", "income", "expense"]).optional().default("all"),
  categoryId: z.string().optional(),
  dateRange: z.enum(["all", "today", "this_week", "this_month", "last_month", "this_quarter", "this_year", "last_year", "custom"]).optional().default("this_month"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  selectedYear: z.number().optional(),
  search: z.string().optional(),
});

export const CreateTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  category_id: z.string().min(1, "Category is required"),
  amount: z.number().positive("Amount must be greater than zero"),
  transaction_date: z.string().min(1, "Transaction date is required"),
  // payment_method, reference_id, notes, created_by not in DB schema cache
});

export const CreateCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  type: z.enum(["income", "expense"]),
});

// ---------------------------------------------------------------------------
// Helper: Calculate Date Range Bounds & Previous Period Bounds
// ---------------------------------------------------------------------------
function getDateBounds(range: string, customStart?: string, customEnd?: string) {
  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = null;

  let prevStart: Date | null = null;
  let prevEnd: Date | null = null;

  if (range === "today") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    prevStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
  } else if (range === "this_week") {
    const day = now.getDay();
    const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
    start = new Date(now.getFullYear(), now.getMonth(), diffToMonday, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), diffToMonday + 6, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear(), now.getMonth(), diffToMonday - 7, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), now.getMonth(), diffToMonday - 1, 23, 59, 59, 999);
  } else if (range === "this_month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  } else if (range === "last_month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0, 23, 59, 59, 999);
  } else if (range === "this_quarter") {
    const currentQuarter = Math.floor(now.getMonth() / 3);
    start = new Date(now.getFullYear(), currentQuarter * 3, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear(), (currentQuarter - 1) * 3, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), currentQuarter * 3, 0, 23, 59, 59, 999);
  } else if (range === "this_year") {
    start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
  } else if (range === "last_year") {
    start = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);

    prevStart = new Date(now.getFullYear() - 2, 0, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear() - 2, 11, 31, 23, 59, 59, 999);
  } else if (range === "custom" && customStart) {
    start = new Date(customStart);
    end = customEnd ? new Date(customEnd) : new Date();
    end.setHours(23, 59, 59, 999);

    const durationMs = end.getTime() - start.getTime();
    prevEnd = new Date(start.getTime() - 1);
    prevStart = new Date(prevEnd.getTime() - durationMs);
  }

  return {
    startISO: start ? start.toISOString() : null,
    endISO: end ? end.toISOString() : null,
    prevStartISO: prevStart ? prevStart.toISOString() : null,
    prevEndISO: prevEnd ? prevEnd.toISOString() : null,
  };
}

// ---------------------------------------------------------------------------
// 1. Get Financial Overview & Analytics Summary
// ---------------------------------------------------------------------------

export const getFinancialSummary = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => TransactionFilterSchema.parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { dateRange, startDate, endDate, selectedYear: requestedYear } = data;
      const { startISO, endISO, prevStartISO, prevEndISO } = getDateBounds(dateRange, startDate, endDate);

      const targetYear = requestedYear || new Date().getFullYear();

      // Fetch all orders & all transactions for full historical depth
      const [ordersRes, txRes, catRes] = await Promise.all([
        supabase.from("orders").select("id, total, status, created_at").order("created_at", { ascending: true }),
        supabase.from("financial_transactions").select("*").order("transaction_date", { ascending: true }),
        supabase.from("financial_categories").select("*").order("name", { ascending: true }),
      ]);

      if (ordersRes.error) throw ordersRes.error;
      if (txRes.error) throw txRes.error;
      if (catRes.error) throw catRes.error;

      const allOrders = ordersRes.data || [];
      const allTx = txRes.data || [];
      const categories = catRes.data || [];

      const categoryMap = new Map<string, { name: string; type: string }>();
      categories.forEach((c: any) => categoryMap.set(c.id, { name: c.name, type: c.type }));

      // Helper: Filter by date range
      const inRange = (dateStr: string, sISO: string | null, eISO: string | null) => {
        if (!dateStr) return false;
        const d = new Date(dateStr).getTime();
        if (sISO && d < new Date(sISO).getTime()) return false;
        if (eISO && d > new Date(eISO).getTime()) return false;
        return true;
      };

      // Current Period Datasets
      const currentOrders = allOrders.filter((o: any) => inRange(o.created_at, startISO, endISO));
      const currentTx = allTx.filter((t: any) => inRange(t.transaction_date, startISO, endISO));

      // Previous Period Datasets (for comparison %)
      const prevOrders = allOrders.filter((o: any) => inRange(o.created_at, prevStartISO, prevEndISO));
      const prevTx = allTx.filter((t: any) => inRange(t.transaction_date, prevStartISO, prevEndISO));

      // Calculations for Current Period
      const validCurrentOrders = currentOrders.filter((o: any) => o.status !== "Cancelled");
      const orderRevenue = validCurrentOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
      const manualIncome = currentTx.filter((t: any) => t.type === "income").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
      const manualExpense = currentTx.filter((t: any) => t.type === "expense").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

      const totalIncome = orderRevenue + manualIncome;
      const totalExpense = manualExpense;
      const netProfit = totalIncome - totalExpense;
      const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
      const totalOrdersCount = validCurrentOrders.length;
      const aov = totalOrdersCount > 0 ? orderRevenue / totalOrdersCount : 0;

      // Calculations for Previous Period
      const validPrevOrders = prevOrders.filter((o: any) => o.status !== "Cancelled");
      const prevOrderRevenue = validPrevOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
      const prevManualIncome = prevTx.filter((t: any) => t.type === "income").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
      const prevManualExpense = prevTx.filter((t: any) => t.type === "expense").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

      const prevTotalIncome = prevOrderRevenue + prevManualIncome;
      const prevTotalExpense = prevManualExpense;
      const prevNetProfit = prevTotalIncome - prevTotalExpense;
      const prevOrdersCount = validPrevOrders.length;
      const prevAov = prevOrdersCount > 0 ? prevOrderRevenue / prevOrdersCount : 0;

      // Comparison Percentage Changes
      const calcPctChange = (current: number, prev: number) => {
        if (prev === 0) return current > 0 ? 100 : 0;
        return ((current - prev) / Math.abs(prev)) * 100;
      };

      const revenueChangePct = calcPctChange(totalIncome, prevTotalIncome);
      const expenseChangePct = calcPctChange(totalExpense, prevTotalExpense);
      const profitChangePct = calcPctChange(netProfit, prevNetProfit);
      const ordersChangePct = calcPctChange(totalOrdersCount, prevOrdersCount);
      const aovChangePct = calcPctChange(aov, prevAov);

      // Category breakdowns with percentages
      const categoryIncomeTotals: Record<string, number> = {};
      const categoryExpenseTotals: Record<string, number> = {};

      const salesCat = categories.find((c: any) => c.name === "Sales / Orders");
      if (salesCat) {
        categoryIncomeTotals[salesCat.id] = orderRevenue;
      }

      currentTx.forEach((t: any) => {
        const amt = Number(t.amount) || 0;
        const catId = t.category_id || "uncategorized";
        if (t.type === "income") {
          categoryIncomeTotals[catId] = (categoryIncomeTotals[catId] || 0) + amt;
        } else {
          categoryExpenseTotals[catId] = (categoryExpenseTotals[catId] || 0) + amt;
        }
      });

      const incomeBreakdown = Object.entries(categoryIncomeTotals).map(([catId, amount]) => {
        const catInfo = categoryMap.get(catId);
        return {
          categoryId: catId,
          categoryName: catInfo ? catInfo.name : "Uncategorized Income",
          amount,
          percentage: totalIncome > 0 ? (amount / totalIncome) * 100 : 0,
        };
      }).sort((a, b) => b.amount - a.amount);

      const expenseBreakdown = Object.entries(categoryExpenseTotals).map(([catId, amount]) => {
        const catInfo = categoryMap.get(catId);
        return {
          categoryId: catId,
          categoryName: catInfo ? catInfo.name : "Uncategorized Expense",
          amount,
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
        };
      }).sort((a, b) => b.amount - a.amount);

      // Top Expense Categories (Sorted)
      const topExpenseCategories = expenseBreakdown.slice(0, 5);

      // -----------------------------------------------------------------------
      // Dynamic Financial Time Series Breakdown Based on Selected Period
      // -----------------------------------------------------------------------
      const monthNames: string[] = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];

      type TimeBucket = {
        label: string;
        shortMonth: string;
        startDateISO: string;
        endDateISO: string;
      };

      const buckets: TimeBucket[] = [];

      if (dateRange === "this_month" || dateRange === "last_month") {
        const refDate = dateRange === "last_month"
          ? new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
          : new Date();
        const year = refDate.getFullYear();
        const month = refDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const monthShort = (monthNames[month] || "").substring(0, 3);

        for (let d = 1; d <= daysInMonth; d++) {
          const dayPad = String(d).padStart(2, "0");
          const mPad = String(month + 1).padStart(2, "0");
          const sISO = `${year}-${mPad}-${dayPad}T00:00:00.000Z`;
          const eISO = `${year}-${mPad}-${dayPad}T23:59:59.999Z`;
          buckets.push({
            label: `${monthShort} ${d}, ${year}`,
            shortMonth: `${monthShort} ${d}`,
            startDateISO: sISO,
            endDateISO: eISO,
          });
        }
      } else if (dateRange === "this_quarter") {
        const now = new Date();
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const qStartMonth = currentQuarter * 3;
        for (let m = qStartMonth; m < qStartMonth + 3; m++) {
          const mPad = String(m + 1).padStart(2, "0");
          const days = new Date(now.getFullYear(), m + 1, 0).getDate();
          buckets.push({
            label: `${monthNames[m] || ""} ${now.getFullYear()}`,
            shortMonth: (monthNames[m] || "").substring(0, 3),
            startDateISO: `${now.getFullYear()}-${mPad}-01T00:00:00.000Z`,
            endDateISO: `${now.getFullYear()}-${mPad}-${String(days).padStart(2, "0")}T23:59:59.999Z`,
          });
        }
      } else if (dateRange === "custom" && startISO && endISO) {
        const sTime = new Date(startISO).getTime();
        const eTime = new Date(endISO).getTime();
        const diffDays = Math.max(1, Math.ceil((eTime - sTime) / (1000 * 60 * 60 * 24)));

        if (diffDays <= 31) {
          const cur = new Date(startISO);
          while (cur.getTime() <= eTime) {
            const y = cur.getFullYear();
            const m = cur.getMonth();
            const d = cur.getDate();
            const dayPad = String(d).padStart(2, "0");
            const mPad = String(m + 1).padStart(2, "0");
            const mShort = (monthNames[m] || "").substring(0, 3);
            buckets.push({
              label: `${mShort} ${d}, ${y}`,
              shortMonth: `${mShort} ${d}`,
              startDateISO: `${y}-${mPad}-${dayPad}T00:00:00.000Z`,
              endDateISO: `${y}-${mPad}-${dayPad}T23:59:59.999Z`,
            });
            cur.setDate(cur.getDate() + 1);
          }
        } else if (diffDays <= 730) {
          const cur = new Date(startISO);
          cur.setDate(1);
          const endObj = new Date(endISO);
          while (cur.getTime() <= endObj.getTime() || (cur.getFullYear() === endObj.getFullYear() && cur.getMonth() === endObj.getMonth())) {
            const y = cur.getFullYear();
            const m = cur.getMonth();
            const mPad = String(m + 1).padStart(2, "0");
            const days = new Date(y, m + 1, 0).getDate();
            const mShort = (monthNames[m] || "").substring(0, 3);
            buckets.push({
              label: `${monthNames[m] || ""} ${y}`,
              shortMonth: `${mShort} '${String(y).slice(-2)}`,
              startDateISO: `${y}-${mPad}-01T00:00:00.000Z`,
              endDateISO: `${y}-${mPad}-${String(days).padStart(2, "0")}T23:59:59.999Z`,
            });
            cur.setMonth(cur.getMonth() + 1);
          }
        } else {
          const startYear = new Date(startISO).getFullYear();
          const endYear = new Date(endISO).getFullYear();
          for (let y = startYear; y <= endYear; y++) {
            buckets.push({
              label: `Year ${y}`,
              shortMonth: String(y),
              startDateISO: `${y}-01-01T00:00:00.000Z`,
              endDateISO: `${y}-12-31T23:59:59.999Z`,
            });
          }
        }
      } else if (dateRange === "all") {
        const orderYears = allOrders.map((o: any) => o.created_at ? new Date(o.created_at).getFullYear() : targetYear);
        const txYears = allTx.map((t: any) => t.transaction_date ? new Date(t.transaction_date).getFullYear() : targetYear);
        const allYears = [...orderYears, ...txYears, targetYear].filter((y: number) => !isNaN(y) && y > 2000);
        const earliestYear = Math.min(...allYears);
        const latestYear = Math.max(...allYears);

        if (latestYear - earliestYear <= 1) {
          for (let y = earliestYear; y <= latestYear; y++) {
            const maxM = y === latestYear ? new Date().getMonth() : 11;
            for (let m = 0; m <= maxM; m++) {
              const mPad = String(m + 1).padStart(2, "0");
              const days = new Date(y, m + 1, 0).getDate();
              const mShort = (monthNames[m] || "").substring(0, 3);
              buckets.push({
                label: `${monthNames[m] || ""} ${y}`,
                shortMonth: earliestYear === latestYear ? mShort : `${mShort} '${String(y).slice(-2)}`,
                startDateISO: `${y}-${mPad}-01T00:00:00.000Z`,
                endDateISO: `${y}-${mPad}-${String(days).padStart(2, "0")}T23:59:59.999Z`,
              });
            }
          }
        } else {
          for (let y = earliestYear; y <= latestYear; y++) {
            buckets.push({
              label: `Year ${y}`,
              shortMonth: String(y),
              startDateISO: `${y}-01-01T00:00:00.000Z`,
              endDateISO: `${y}-12-31T23:59:59.999Z`,
            });
          }
        }
      } else {
        // Default: this_year or last_year -> 12 calendar months
        const y = dateRange === "last_year" ? targetYear - 1 : targetYear;
        for (let m = 0; m < 12; m++) {
          const mPad = String(m + 1).padStart(2, "0");
          const days = new Date(y, m + 1, 0).getDate();
          buckets.push({
            label: `${monthNames[m] || ""} ${y}`,
            shortMonth: (monthNames[m] || "").substring(0, 3),
            startDateISO: `${y}-${mPad}-01T00:00:00.000Z`,
            endDateISO: `${y}-${mPad}-${String(days).padStart(2, "0")}T23:59:59.999Z`,
          });
        }
      }

      // Calculate revenue, expense, profit for each time bucket
      const monthlyBreakdown = buckets.map((bucket, idx) => {
        const bStart = new Date(bucket.startDateISO).getTime();
        const bEnd = new Date(bucket.endDateISO).getTime();

        const bOrders = allOrders.filter((o: any) => {
          if (!o.created_at || o.status === "Cancelled") return false;
          const t = new Date(o.created_at).getTime();
          return t >= bStart && t <= bEnd;
        });

        const bTx = allTx.filter((t: any) => {
          if (!t.transaction_date) return false;
          const tTime = new Date(t.transaction_date).getTime();
          return tTime >= bStart && tTime <= bEnd;
        });

        const bOrderRev = bOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const bManualInc = bTx.filter((t: any) => t.type === "income").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
        const bExp = bTx.filter((t: any) => t.type === "expense").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

        const bRev = bOrderRev + bManualInc;
        const bProfit = bRev - bExp;
        const bMargin = bRev > 0 ? (bProfit / bRev) * 100 : 0;
        const bOrdersCount = bOrders.length;
        const bAov = bOrdersCount > 0 ? bRev / bOrdersCount : 0;

        return {
          monthIndex: idx,
          monthName: bucket.label,
          shortMonth: bucket.shortMonth,
          yearMonth: bucket.label,
          revenue: bRev,
          expenses: bExp,
          profit: bProfit,
          margin: Number(bMargin.toFixed(1)),
          orders: bOrdersCount,
          aov: Math.round(bAov),
          isLoss: bProfit < 0,
          isProfitable: bProfit > 0,
        };
      });

      // -----------------------------------------------------------------------
      // Financial Performance Highlights
      // -----------------------------------------------------------------------
      const monthsWithData = monthlyBreakdown.filter((m) => m.revenue > 0 || m.expenses > 0);
      const sortedByRev = [...monthlyBreakdown].sort((a, b) => b.revenue - a.revenue);
      const sortedByProfit = [...monthlyBreakdown].sort((a, b) => b.profit - a.profit);
      const sortedByExp = [...monthlyBreakdown].sort((a, b) => b.expenses - a.expenses);

      const topRev = sortedByRev[0];
      const topProfit = sortedByProfit[0];
      const topExp = sortedByExp[0];
      const lowestRev = [...monthlyBreakdown].filter(m => m.revenue > 0).sort((a, b) => a.revenue - b.revenue)[0];

      const highestRevenueMonth = topRev && topRev.revenue > 0 ? { month: topRev.monthName, amount: topRev.revenue } : null;
      const lowestRevenueMonth = lowestRev ? { month: lowestRev.monthName, amount: lowestRev.revenue } : null;
      const highestProfitMonth = topProfit && topProfit.profit > 0 ? { month: topProfit.monthName, amount: topProfit.profit } : null;
      const highestExpenseMonth = topExp && topExp.expenses > 0 ? { month: topExp.monthName, amount: topExp.expenses } : null;

      const profitableMonthsCount = monthlyBreakdown.filter((m) => m.profit > 0).length;
      const lossMonthsCount = monthlyBreakdown.filter((m) => m.profit < 0).length;

      // -----------------------------------------------------------------------
      // Multi-Year & YoY Comparison Data
      // -----------------------------------------------------------------------
      const yearsSet = new Set<number>();
      allOrders.forEach((o: any) => {
        if (o.created_at) yearsSet.add(new Date(o.created_at).getFullYear());
      });
      allTx.forEach((t: any) => {
        if (t.transaction_date) yearsSet.add(new Date(t.transaction_date).getFullYear());
      });
      yearsSet.add(new Date().getFullYear());
      const availableYears = Array.from(yearsSet).sort((a, b) => b - a);

      const prevYear = targetYear - 1;
      const hasYoYData = availableYears.includes(prevYear);

      let yoyComparison = null;
      if (hasYoYData) {
        const targetYearOrders = allOrders.filter((o: any) => o.created_at?.startsWith(`${targetYear}`) && o.status !== "Cancelled");
        const targetYearTx = allTx.filter((t: any) => t.transaction_date?.startsWith(`${targetYear}`));
        const targetYearRev = targetYearOrders.reduce((s: number, o: any) => s + (Number(o.total) || 0), 0) +
          targetYearTx.filter((t: any) => t.type === "income").reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);
        const targetYearExp = targetYearTx.filter((t: any) => t.type === "expense").reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);
        const targetYearProfit = targetYearRev - targetYearExp;

        // Calculate previous year totals
        const prevYearOrders = allOrders.filter((o: any) => o.created_at?.startsWith(`${prevYear}`) && o.status !== "Cancelled");
        const prevYearTx = allTx.filter((t: any) => t.transaction_date?.startsWith(`${prevYear}`));

        const prevYearOrderRev = prevYearOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const prevYearManualInc = prevYearTx.filter((t: any) => t.type === "income").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
        const prevYearExp = prevYearTx.filter((t: any) => t.type === "expense").reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

        const prevYearRev = prevYearOrderRev + prevYearManualInc;
        const prevYearProfit = prevYearRev - prevYearExp;

        yoyComparison = {
          currentYear: targetYear,
          previousYear: prevYear,
          currentRevenue: targetYearRev,
          previousRevenue: prevYearRev,
          revenueChangePct: calcPctChange(targetYearRev, prevYearRev),
          currentExpenses: targetYearExp,
          previousExpenses: prevYearExp,
          expenseChangePct: calcPctChange(targetYearExp, prevYearExp),
          currentProfit: targetYearProfit,
          previousProfit: prevYearProfit,
          profitChangePct: calcPctChange(targetYearProfit, prevYearProfit),
        };
      }

      // Formatted list of all transactions with category names
      const formattedTransactions = currentTx.map((t: any) => ({
        ...t,
        categoryName: categoryMap.get(t.category_id)?.name || "Uncategorized",
      }));

      return {
        summary: {
          totalIncome,
          totalExpense,
          netProfit,
          profitMargin,
          orderRevenue,
          manualIncome,
          manualExpense,
          totalOrdersCount,
          deliveredOrdersCount: currentOrders.filter((o: any) => o.status === "Delivered").length,
          aov,
          // Comparisons vs Previous Period
          revenueChangePct,
          expenseChangePct,
          profitChangePct,
          ordersChangePct,
          aovChangePct,
        },
        monthlyBreakdown,
        incomeBreakdown,
        expenseBreakdown,
        topExpenseCategories,
        highlights: {
          highestRevenueMonth,
          lowestRevenueMonth,
          highestProfitMonth,
          highestExpenseMonth,
          profitableMonthsCount,
          lossMonthsCount,
          totalMonthsAnalyzed: monthsWithData.length,
        },
        availableYears,
        selectedYear: targetYear,
        yoyComparison,
        hasYoYData,
        recentTransactions: formattedTransactions.slice(0, 10),
        allTransactions: formattedTransactions,
        categories,
      };
    } catch (err: any) {
      console.error("[getFinancialSummary Error]:", err);
      throw new Error(err.message || "Failed to fetch financial summary");
    }
  });

// ---------------------------------------------------------------------------
// 2. Get Financial Categories
// ---------------------------------------------------------------------------

export const getFinancialCategories = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { data, error } = await supabase
        .from("financial_categories")
        .select("*")
        .order("type", { ascending: true })
        .order("name", { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (err: any) {
      console.error("[getFinancialCategories Error]:", err);
      throw new Error(err.message || "Failed to fetch financial categories");
    }
  });

// ---------------------------------------------------------------------------
// 3. Add Financial Transaction
// ---------------------------------------------------------------------------

export const addFinancialTransaction = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => CreateTransactionSchema.parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const userId = context?.userId || null;

      // Only insert columns that exist in the real DB table
      const newTransaction = {
        type: data.type,
        category_id: data.category_id,
        amount: data.amount,
        transaction_date: data.transaction_date,
        // payment_method, reference_id, notes, created_by excluded — not in schema cache
      };

      const { data: created, error } = await supabase
        .from("financial_transactions")
        .insert(newTransaction)
        .select("*")
        .single();

      if (error) throw error;
      return created;
    } catch (err: any) {
      console.error("[addFinancialTransaction Error]:", err);
      throw new Error(err.message || "Failed to add financial transaction");
    }
  });

// ---------------------------------------------------------------------------
// 4. Delete Financial Transaction
// ---------------------------------------------------------------------------

export const deleteFinancialTransaction = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((id: unknown) => z.string().min(1).parse(id))
  .handler(async ({ data: id, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { error } = await supabase
        .from("financial_transactions")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { success: true, id };
    } catch (err: any) {
      console.error("[deleteFinancialTransaction Error]:", err);
      throw new Error(err.message || "Failed to delete financial transaction");
    }
  });

// ---------------------------------------------------------------------------
// 5. Create Financial Category
// ---------------------------------------------------------------------------

export const createFinancialCategory = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => CreateCategorySchema.parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const newCategory = {
        name: data.name,
        type: data.type,
        is_system: false,
        is_active: true,
      };

      const { data: created, error } = await supabase
        .from("financial_categories")
        .insert(newCategory)
        .select("*")
        .single();

      if (error) throw error;
      return created;
    } catch (err: any) {
      console.error("[createFinancialCategory Error]:", err);
      throw new Error(err.message || "Failed to create financial category");
    }
  });
