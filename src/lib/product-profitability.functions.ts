import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminAuth } from "@/integrations/supabase/auth-middleware";

async function getSupabase() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const ProductProfitabilityFilterSchema = z.object({
  dateRange: z.enum(["all", "today", "this_week", "this_month", "last_month", "this_quarter", "this_year", "last_year", "custom"]).optional().default("this_month"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  category: z.string().optional().default("all"),
  gender: z.string().optional().default("all"),
  search: z.string().optional(),
  sortBy: z.enum(["revenue", "grossProfit", "margin", "unitsSold"]).optional().default("revenue"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

// Helper: Calculate Date Range Bounds
function getDateBounds(range: string, customStart?: string, customEnd?: string) {
  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = null;

  if (range === "today") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === "this_week") {
    const day = now.getDay();
    const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
    start = new Date(now.getFullYear(), now.getMonth(), diffToMonday, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), diffToMonday + 6, 23, 59, 59, 999);
  } else if (range === "this_month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  } else if (range === "last_month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  } else if (range === "this_quarter") {
    const currentQuarter = Math.floor(now.getMonth() / 3);
    start = new Date(now.getFullYear(), currentQuarter * 3, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0, 23, 59, 59, 999);
  } else if (range === "this_year") {
    start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
  } else if (range === "last_year") {
    start = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
  } else if (range === "custom" && customStart) {
    start = new Date(customStart);
    end = customEnd ? new Date(customEnd) : new Date();
    end.setHours(23, 59, 59, 999);
  }

  return {
    startISO: start ? start.toISOString() : null,
    endISO: end ? end.toISOString() : null,
  };
}

// ---------------------------------------------------------------------------
// 1. Get Product Profitability & COGS Overview
// ---------------------------------------------------------------------------

export const getProductProfitabilitySummary = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => ProductProfitabilityFilterSchema.parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { dateRange, startDate, endDate, category, gender, search, sortBy, sortOrder } = data;
      const { startISO, endISO } = getDateBounds(dateRange, startDate, endDate);

      // Fetch products catalog
      const { data: products, error: prodErr } = await supabase
        .from("products")
        .select("*");
      if (prodErr) throw prodErr;

      const productList = products || [];
      const productMap = new Map<string, any>();
      const productSlugMap = new Map<string, any>();
      const productNameMap = new Map<string, any>();

      productList.forEach((p: any) => {
        productMap.set(p.id, p);
        if (p.slug) productSlugMap.set(p.slug.toLowerCase(), p);
        if (p.name) productNameMap.set(p.name.toLowerCase(), p);
      });

      // Fetch Non-Cancelled Orders in period
      let ordersQuery = supabase.from("orders").select("id, items, created_at, status").neq("status", "Cancelled");
      if (startISO) ordersQuery = ordersQuery.gte("created_at", startISO);
      if (endISO) ordersQuery = ordersQuery.lte("created_at", endISO);

      const { data: orders, error: ordersErr } = await ordersQuery;
      if (ordersErr) throw ordersErr;

      const validOrders = orders || [];

      // Per-product Sales Aggregator Map
      const statsMap = new Map<string, {
        productId: string;
        productName: string;
        slug: string;
        imageUrl: string;
        category: string;
        gender: string;
        sellingPrice: number;
        costPrice: number | null;
        hasCostData: boolean;
        unitsSold: number;
        revenue: number;
      }>();

      // Initialize stats map for all products in catalog
      productList.forEach((p: any) => {
        statsMap.set(p.id, {
          productId: p.id,
          productName: p.name,
          slug: p.slug,
          imageUrl: p.image_url || "",
          category: p.category || "Fragrance",
          gender: p.gender || "unisex",
          sellingPrice: Number(p.price) || 0,
          costPrice: p.cost_price != null ? Number(p.cost_price) : null,
          hasCostData: p.cost_price != null && !isNaN(Number(p.cost_price)),
          unitsSold: 0,
          revenue: 0,
        });
      });

      // Aggregate Order Items
      validOrders.forEach((o: any) => {
        const items = Array.isArray(o.items) ? o.items : [];
        items.forEach((item: any) => {
          const qty = Number(item.quantity) || 1;
          const itemPrice = Number(item.price) || 0;
          const itemRevenue = itemPrice * qty;

          // Match product by id, slug, or name
          let matchedProd = null;
          if (item.id && productMap.has(item.id)) {
            matchedProd = productMap.get(item.id);
          } else if (item.slug && productSlugMap.has(String(item.slug).toLowerCase())) {
            matchedProd = productSlugMap.get(String(item.slug).toLowerCase());
          } else if (item.name && productNameMap.has(String(item.name).toLowerCase())) {
            matchedProd = productNameMap.get(String(item.name).toLowerCase());
          }

          if (matchedProd) {
            const stat = statsMap.get(matchedProd.id);
            if (stat) {
              stat.unitsSold += qty;
              stat.revenue += itemRevenue;
            }
          }
        });
      });

      // Compute COGS, Gross Profit, Gross Margin % per product
      let totalProductRevenue = 0;
      let totalCOGS = 0;
      let totalGrossProfit = 0;
      let missingCostCount = 0;

      const productProfitabilityList = Array.from(statsMap.values()).map((stat) => {
        const cogs = stat.hasCostData ? stat.unitsSold * stat.costPrice! : null;
        const grossProfit = stat.hasCostData ? stat.revenue - cogs! : null;
        const grossMargin = stat.hasCostData && stat.revenue > 0 ? (grossProfit! / stat.revenue) * 100 : null;
        const isGrossLoss = grossProfit !== null && grossProfit < 0;

        totalProductRevenue += stat.revenue;

        if (stat.hasCostData) {
          totalCOGS += cogs!;
          totalGrossProfit += grossProfit!;
        } else {
          missingCostCount++;
        }

        return {
          ...stat,
          cogs,
          grossProfit,
          grossMargin,
          isGrossLoss,
        };
      });

      const avgGrossMargin = totalProductRevenue > 0 && totalCOGS >= 0 ? (totalGrossProfit / totalProductRevenue) * 100 : 0;

      // Filter product list by Category, Gender, and Search
      let filteredProducts = productProfitabilityList.filter((p) => {
        const matchesCategory = category === "all" || p.category.toLowerCase() === category.toLowerCase();
        const matchesGender = gender === "all" || p.gender.toLowerCase() === gender.toLowerCase();
        const matchesSearch = !search || p.productName.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase());

        return matchesCategory && matchesGender && matchesSearch;
      });

      // Sort products based on sortBy and sortOrder
      filteredProducts.sort((a, b) => {
        let valA = 0;
        let valB = 0;

        if (sortBy === "revenue") {
          valA = a.revenue;
          valB = b.revenue;
        } else if (sortBy === "unitsSold") {
          valA = a.unitsSold;
          valB = b.unitsSold;
        } else if (sortBy === "grossProfit") {
          valA = a.grossProfit ?? -Infinity;
          valB = b.grossProfit ?? -Infinity;
        } else if (sortBy === "margin") {
          valA = a.grossMargin ?? -Infinity;
          valB = b.grossMargin ?? -Infinity;
        }

        return sortOrder === "asc" ? valA - valB : valB - valA;
      });

      // Performance Highlights
      const productsWithSales = productProfitabilityList.filter((p) => p.unitsSold > 0);
      const sortedByRev = [...productsWithSales].sort((a, b) => b.revenue - a.revenue);
      const sortedByProfit = [...productsWithSales].filter((p) => p.hasCostData).sort((a, b) => (b.grossProfit || 0) - (a.grossProfit || 0));
      const sortedByMargin = [...productsWithSales].filter((p) => p.hasCostData).sort((a, b) => (b.grossMargin || 0) - (a.grossMargin || 0));
      const sortedByUnits = [...productsWithSales].sort((a, b) => b.unitsSold - a.unitsSold);

      const highlights = {
        highestRevenueProduct: sortedByRev[0] || null,
        highestGrossProfitProduct: sortedByProfit[0] || null,
        highestMarginProduct: sortedByMargin[0] || null,
        mostSoldProduct: sortedByUnits[0] || null,
        lowestPerformingProducts: [...productsWithSales].sort((a, b) => a.revenue - b.revenue).slice(0, 3),
      };

      // Category & Gender Aggregated Breakdown
      const categoryGenderTotals: Record<string, { name: string; revenue: number; cogs: number; grossProfit: number; units: number }> = {};

      productProfitabilityList.forEach((p) => {
        const key = `${p.gender}_${p.category}`;
        const label = `${p.gender.toUpperCase()} — ${p.category}`;

        if (!categoryGenderTotals[key]) {
          categoryGenderTotals[key] = { name: label, revenue: 0, cogs: 0, grossProfit: 0, units: 0 };
        }

        categoryGenderTotals[key].revenue += p.revenue;
        if (p.hasCostData) {
          categoryGenderTotals[key].cogs += p.cogs!;
          categoryGenderTotals[key].grossProfit += p.grossProfit!;
        }
        categoryGenderTotals[key].units += p.unitsSold;
      });

      const categoryBreakdown = Object.values(categoryGenderTotals).map((cat) => ({
        ...cat,
        margin: cat.revenue > 0 ? (cat.grossProfit / cat.revenue) * 100 : 0,
      })).sort((a, b) => b.revenue - a.revenue);

      return {
        summary: {
          totalProductRevenue,
          totalCOGS,
          totalGrossProfit,
          avgGrossMargin,
          missingCostCount,
          totalProductsCount: productList.length,
          activeProductsSold: productsWithSales.length,
        },
        products: filteredProducts,
        allProducts: productProfitabilityList,
        highlights,
        categoryBreakdown,
      };
    } catch (err: any) {
      console.error("[getProductProfitabilitySummary Error]:", err);
      throw new Error(err.message || "Failed to fetch product profitability summary");
    }
  });

// ---------------------------------------------------------------------------
// 2. Get Single Product Detailed Profitability History
// ---------------------------------------------------------------------------

export const getProductDetailProfitability = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => z.object({ productId: z.string(), year: z.number().optional() }).parse(data))
  .handler(async ({ data, context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());
      const { productId, year: requestedYear } = data;
      const targetYear = requestedYear || new Date().getFullYear();

      // Fetch Product
      const { data: product, error: prodErr } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (prodErr || !product) throw new Error("Product not found");

      const costPrice = product.cost_price != null ? Number(product.cost_price) : null;
      const hasCostData = costPrice !== null && !isNaN(costPrice);

      // Fetch Orders for the target year
      const startOfYear = `${targetYear}-01-01T00:00:00.000Z`;
      const endOfYear = `${targetYear}-12-31T23:59:59.999Z`;

      const { data: orders, error: ordersErr } = await supabase
        .from("orders")
        .select("id, items, created_at, status")
        .neq("status", "Cancelled")
        .gte("created_at", startOfYear)
        .lte("created_at", endOfYear);

      if (ordersErr) throw ordersErr;

      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];

      const monthlyHistory = monthNames.map((mName, idx) => {
        const yearMonthPrefix = `${targetYear}-${String(idx + 1).padStart(2, "0")}`;
        const monthOrders = (orders || []).filter((o: any) => o.created_at?.startsWith(yearMonthPrefix));

        let mUnits = 0;
        let mRevenue = 0;

        monthOrders.forEach((o: any) => {
          const items = Array.isArray(o.items) ? o.items : [];
          items.forEach((item: any) => {
            if (item.id === product.id || item.slug === product.slug || item.name?.toLowerCase() === product.name?.toLowerCase()) {
              const qty = Number(item.quantity) || 1;
              const price = Number(item.price) || 0;
              mUnits += qty;
              mRevenue += price * qty;
            }
          });
        });

        const mCogs = hasCostData ? mUnits * costPrice! : null;
        const mGrossProfit = hasCostData ? mRevenue - mCogs! : null;
        const mMargin = hasCostData && mRevenue > 0 ? (mGrossProfit! / mRevenue) * 100 : null;

        return {
          monthIndex: idx,
          monthName: mName,
          shortMonth: mName.substring(0, 3),
          unitsSold: mUnits,
          revenue: mRevenue,
          cogs: mCogs,
          grossProfit: mGrossProfit,
          margin: mMargin != null ? Number(mMargin.toFixed(1)) : null,
        };
      });

      const totalUnits = monthlyHistory.reduce((s, m) => s + m.unitsSold, 0);
      const totalRevenue = monthlyHistory.reduce((s, m) => s + m.revenue, 0);
      const totalCOGS = hasCostData ? totalUnits * costPrice! : null;
      const totalGrossProfit = hasCostData ? totalRevenue - totalCOGS! : null;
      const totalMargin = hasCostData && totalRevenue > 0 ? (totalGrossProfit! / totalRevenue) * 100 : null;

      return {
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          imageUrl: product.image_url,
          category: product.category,
          gender: product.gender,
          sellingPrice: Number(product.price),
          costPrice,
          hasCostData,
        },
        year: targetYear,
        summary: {
          totalUnits,
          totalRevenue,
          totalCOGS,
          totalGrossProfit,
          totalMargin,
        },
        monthlyHistory,
      };
    } catch (err: any) {
      console.error("[getProductDetailProfitability Error]:", err);
      throw new Error(err.message || "Failed to fetch product detail profitability");
    }
  });
