import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminAuth } from "@/integrations/supabase/auth-middleware";
import {
  MonthlyDataPoint,
  checkForecastDataAvailability,
  generateFinancialForecasts,
  analyzeProductDemandForecasts,
  detectBusinessAnomalies,
} from "./data-science.engine";

async function getSupabase() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------
export const ForecastRequestSchema = z.object({
  horizon: z.union([z.literal(1), z.literal(3), z.literal(6)]).optional().default(3),
  forceRefresh: z.boolean().optional().default(false),
});

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// ---------------------------------------------------------------------------
// 1. Get Complete Business Forecasting & Data Science Analytics
// ---------------------------------------------------------------------------
export const getBusinessForecasting = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => ForecastRequestSchema.parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { horizon } = data;

      // 1. Fetch raw data concurrently from Supabase
      const [ordersRes, txRes, prodsRes] = await Promise.all([
        supabase
          .from("orders")
          .select("id, total, status, items, created_at")
          .neq("status", "Cancelled")
          .order("created_at", { ascending: true }),
        supabase
          .from("financial_transactions")
          .select("id, type, amount, transaction_date, category_id")
          .order("transaction_date", { ascending: true }),
        supabase
          .from("products")
          .select("id, name, slug, price, cost_price, category, gender, image_url")
          .order("name", { ascending: true }),
      ]);

      if (ordersRes.error) throw ordersRes.error;
      if (txRes.error) throw txRes.error;
      if (prodsRes.error) throw prodsRes.error;

      const orders = ordersRes.data || [];
      const transactions = txRes.data || [];
      const products = prodsRes.data || [];

      // 2. Aggregate monthly buckets across chronological history
      const monthlyBuckets = new Map<string, {
        revenue: number;
        expenses: number;
        ordersCount: number;
      }>();

      // Product units per month: productId -> (YYYY-MM -> units)
      const monthlyProductUnits = new Map<string, Map<string, number>>();
      products.forEach((p: any) => {
        monthlyProductUnits.set(p.id, new Map<string, number>());
      });

      // Aggregate valid orders
      orders.forEach((o: any) => {
        if (!o.created_at) return;
        const ym = o.created_at.slice(0, 7); // "YYYY-MM"
        if (!monthlyBuckets.has(ym)) {
          monthlyBuckets.set(ym, { revenue: 0, expenses: 0, ordersCount: 0 });
        }
        const b = monthlyBuckets.get(ym)!;
        const total = Number(o.total) || 0;
        b.revenue += total;
        b.ordersCount += 1;

        // Parse items for product demand
        const items = Array.isArray(o.items) ? o.items : [];
        items.forEach((item: any) => {
          const qty = Number(item.quantity) || 1;
          const pid = item.product_id || item.id;
          if (pid && monthlyProductUnits.has(pid)) {
            const pMap = monthlyProductUnits.get(pid)!;
            pMap.set(ym, (pMap.get(ym) || 0) + qty);
          } else {
            // Check by name or slug match
            const match = products.find(
              (p: any) =>
                (p.name && item.name && p.name.toLowerCase() === item.name.toLowerCase()) ||
                (p.slug && item.slug && p.slug.toLowerCase() === item.slug.toLowerCase())
            );
            if (match) {
              const pMap = monthlyProductUnits.get(match.id)!;
              pMap.set(ym, (pMap.get(ym) || 0) + qty);
            }
          }
        });
      });

      // Aggregate financial transactions
      transactions.forEach((t: any) => {
        if (!t.transaction_date) return;
        const ym = t.transaction_date.slice(0, 7);
        if (!monthlyBuckets.has(ym)) {
          monthlyBuckets.set(ym, { revenue: 0, expenses: 0, ordersCount: 0 });
        }
        const b = monthlyBuckets.get(ym)!;
        const amt = Number(t.amount) || 0;
        if (t.type === "expense") {
          b.expenses += amt;
        } else if (t.type === "income") {
          b.revenue += amt;
        }
      });

      // 3. Build chronological MonthlyDataPoint array
      const sortedPeriods = Array.from(monthlyBuckets.keys()).sort();

      const history: MonthlyDataPoint[] = sortedPeriods.map((ym) => {
        const b = monthlyBuckets.get(ym)!;
        const [, mStr] = ym.split("-");
        const mIdx = parseInt(mStr || "1", 10) - 1;
        const mName = monthNames[mIdx] || ym;
        const profit = b.revenue - b.expenses;
        const aov = b.ordersCount > 0 ? b.revenue / b.ordersCount : 0;

        return {
          period: ym,
          monthName: mName,
          revenue: Math.round(b.revenue),
          expenses: Math.round(b.expenses),
          profit: Math.round(profit),
          ordersCount: b.ordersCount,
          aov: Math.round(aov),
        };
      });

      // 4. Run Data Sufficiency Check
      const sufficiency = checkForecastDataAvailability(history);

      // 5. If insufficient historical data exists, return honest transparency state immediately
      if (!sufficiency.isSufficient) {
        return {
          sufficiency,
          history,
          forecastHorizon: horizon,
          forecastAvailable: false,
          revenueForecast: null,
          expenseForecast: null,
          profitForecast: null,
          productDemand: [],
          anomalies: [],
          timestamp: new Date().toISOString(),
        };
      }

      // 6. Run Time-Series Machine Learning Models
      const { revenueForecast, expenseForecast, profitForecast } = generateFinancialForecasts(
        history,
        horizon
      );

      // 7. Product Demand Forecasting & Trend Analysis
      const productDemand = analyzeProductDemandForecasts(
        products.map((p: any) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          gender: p.gender,
          imageUrl: p.image_url,
        })),
        monthlyProductUnits,
        sortedPeriods
      );

      // 8. Anomaly Detection
      const anomalies = detectBusinessAnomalies(history);

      return {
        sufficiency,
        history,
        forecastHorizon: horizon,
        forecastAvailable: true,
        revenueForecast,
        expenseForecast,
        profitForecast,
        productDemand,
        anomalies,
        timestamp: new Date().toISOString(),
      };
    } catch (err: any) {
      console.error("[getBusinessForecasting Error]:", err);
      throw new Error(err.message || "Failed to generate business forecasts");
    }
  });
