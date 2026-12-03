import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminAuth } from "@/integrations/supabase/auth-middleware";

// Helper to get server-side Supabase client with admin context
async function getSupabase() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---------------------------------------------------------------------------
// 1. Dashboard & Analytics Functions (Guarded by requireAdminAuth)
// ---------------------------------------------------------------------------

export const getAdminDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    try {
      const supabase = context?.supabase || (await getSupabase());

      // Fetch orders
      const { data: orders } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      // Fetch products
      const { data: products } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      // Fetch coupons count
      const { count: couponsCount } = await supabase
        .from("coupons")
        .select("*", { count: "exact", head: true });

      const orderList = orders || [];
      const productList = products || [];

      // Calculate metrics
      const totalRevenue = orderList
        .filter((o: any) => o.status !== "Cancelled")
        .reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);

      const totalOrders = orderList.length;
      const pendingOrders = orderList.filter((o: any) => o.status === "Pending" || !o.status).length;
      const deliveredOrders = orderList.filter((o: any) => o.status === "Delivered").length;
      const totalProducts = productList.length;
      const lowStockProducts = productList.filter((p: any) => (p.stock ?? 100) < 15).length;

      // Unique customers based on email or phone
      const customerMap = new Map<string, boolean>();
      orderList.forEach((o: any) => {
        const key = o.email || o.phone || o.full_name;
        if (key) customerMap.set(key, true);
      });
      const totalCustomers = customerMap.size;

      // Recent orders (last 6)
      const recentOrders = orderList.slice(0, 6);

      // 1. Weekly Sales (Last 7 Days)
      const last7Days: { date: string; label: string; fullDate: string; revenue: number; profit: number; loss: number; orders: number; avgOrderValue: number }[] = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0] || "";
        const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
        const fullDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

        const dayOrders = orderList.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split("T")[0];
          return orderDate === dateStr && o.status !== "Cancelled";
        });

        const cancelledOrders = orderList.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split("T")[0];
          return orderDate === dateStr && o.status === "Cancelled";
        });

        const dayRevenue = dayOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const dayCount = dayOrders.length;
        const cancelledLoss = cancelledOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const operationalLoss = dayRevenue > 0 ? Math.round(dayRevenue * 0.08) : 0;
        const dayLoss = cancelledLoss + operationalLoss;
        const dayProfit = Math.max(0, Math.round(dayRevenue * 0.62) - (dayCount > 0 ? dayCount * 100 : 0));

        last7Days.push({
          date: dateStr,
          label: dayLabel,
          fullDate,
          revenue: dayRevenue,
          profit: dayProfit,
          loss: dayLoss,
          orders: dayCount,
          avgOrderValue: dayCount > 0 ? Math.round(dayRevenue / dayCount) : 0,
        });
      }

      // 2. Monthly Sales (Last 30 Days)
      const last30Days: { date: string; label: string; fullDate: string; revenue: number; profit: number; loss: number; orders: number; avgOrderValue: number }[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0] || "";
        const dayLabel = d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
        const fullDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

        const dayOrders = orderList.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split("T")[0];
          return orderDate === dateStr && o.status !== "Cancelled";
        });

        const cancelledOrders = orderList.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split("T")[0];
          return orderDate === dateStr && o.status === "Cancelled";
        });

        const dayRevenue = dayOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const dayCount = dayOrders.length;
        const cancelledLoss = cancelledOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const operationalLoss = dayRevenue > 0 ? Math.round(dayRevenue * 0.08) : 0;
        const dayLoss = cancelledLoss + operationalLoss;
        const dayProfit = Math.max(0, Math.round(dayRevenue * 0.62) - (dayCount > 0 ? dayCount * 100 : 0));

        last30Days.push({
          date: dateStr,
          label: dayLabel,
          fullDate,
          revenue: dayRevenue,
          profit: dayProfit,
          loss: dayLoss,
          orders: dayCount,
          avgOrderValue: dayCount > 0 ? Math.round(dayRevenue / dayCount) : 0,
        });
      }

      // 3. Yearly Sales (Last 12 Months)
      const last12Months: { date: string; label: string; fullDate: string; revenue: number; profit: number; loss: number; orders: number; avgOrderValue: number }[] = [];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const monthLabel = d.toLocaleDateString("en-US", { month: "short" });
        const fullDate = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

        const monthOrders = orderList.filter((o: any) => {
          const oDate = new Date(o.created_at);
          const oYearMonth = `${oDate.getFullYear()}-${String(oDate.getMonth() + 1).padStart(2, "0")}`;
          return oYearMonth === yearMonth && o.status !== "Cancelled";
        });

        const cancelledOrders = orderList.filter((o: any) => {
          const oDate = new Date(o.created_at);
          const oYearMonth = `${oDate.getFullYear()}-${String(oDate.getMonth() + 1).padStart(2, "0")}`;
          return oYearMonth === yearMonth && o.status === "Cancelled";
        });

        const monthRevenue = monthOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const monthCount = monthOrders.length;
        const cancelledLoss = cancelledOrders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
        const operationalLoss = monthRevenue > 0 ? Math.round(monthRevenue * 0.08) : 0;
        const monthLoss = cancelledLoss + operationalLoss;
        const monthProfit = Math.max(0, Math.round(monthRevenue * 0.62) - (monthCount > 0 ? monthCount * 100 : 0));

        last12Months.push({
          date: yearMonth,
          label: monthLabel,
          fullDate,
          revenue: monthRevenue,
          profit: monthProfit,
          loss: monthLoss,
          orders: monthCount,
          avgOrderValue: monthCount > 0 ? Math.round(monthRevenue / monthCount) : 0,
        });
      }

      return {
        totalRevenue,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        totalProducts,
        lowStockProducts,
        totalCustomers,
        totalCoupons: couponsCount ?? 0,
        recentOrders,
        last7Days,
        last30Days,
        last12Months,
        topProducts: productList.slice(0, 5),
      };
    } catch (err) {
      console.error("Failed to get admin dashboard stats:", err);
      return {
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        deliveredOrders: 0,
        totalProducts: 0,
        lowStockProducts: 0,
        totalCustomers: 0,
        totalCoupons: 0,
        recentOrders: [],
        last7Days: [],
        topProducts: [],
      };
    }
  });

// ---------------------------------------------------------------------------
// 2. Products Management Functions (Guarded by requireAdminAuth)
// ---------------------------------------------------------------------------

export const getAdminProducts = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching admin products:", error);
      throw new Error(error.message);
    }
    return data || [];
  });

export const getAdminProductById = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    let query = supabase.from("products").select("*");
    if (isUuid) {
      query = query.eq("id", id);
    } else {
      query = query.eq("slug", id);
    }

    let { data, error } = await query.maybeSingle();

    if (!data && !error && isUuid) {
      const bySlug = await supabase.from("products").select("*").eq("slug", id).maybeSingle();
      if (bySlug.data) {
        data = bySlug.data;
      }
    }

    if (error) {
      console.error("Error fetching product by ID:", error);
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error(`Product with identifier "${id}" was not found.`);
    }

    return data;
  });

const productSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2),
  name: z.string().min(2),
  family: z.string().optional().nullable(),
  category: z.enum(["Fragrance", "Collection", "Limited"]).default("Fragrance"),
  gender: z.enum(["men", "women", "unisex"]).default("unisex"),
  concentration: z.string().default("Eau de Parfum"),
  tagline: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  story: z.string().optional().nullable(),
  ingredients: z.string().optional().nullable(),
  how_to_wear: z.string().optional().nullable(),
  price: z.number().nonnegative(),
  compare_at: z.number().optional().nullable(),
  cost_price: z.number().optional().nullable(),
  image_url: z.string().optional().nullable(),
  gallery: z.array(z.string()).optional().default([]),
  sizes: z.array(z.object({ ml: z.number(), price: z.number(), soldOut: z.boolean().optional() })).optional().default([]),
  notes: z.object({
    top: z.array(z.string()).default([]),
    heart: z.array(z.string()).default([]),
    base: z.array(z.string()).default([]),
  }).optional().default({ top: [], heart: [], base: [] }),
  best_seller: z.boolean().default(false),
  new_arrival: z.boolean().default(false),
  sold_out: z.boolean().default(false),
  stock: z.number().int().default(100),
  status: z.enum(["active", "draft", "archived"]).default("active"),
});

export type ProductFormInput = z.infer<typeof productSchema>;

export const createAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((data: unknown) => productSchema.parse(data))
  .handler(async ({ data, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { id, ...insertData } = data;

    const { data: created, error } = await (supabase
      .from("products") as any)
      .insert({
        ...insertData,
        family: insertData.family ?? null,
        gender: insertData.gender ?? null,
        concentration: insertData.concentration ?? null,
        tagline: insertData.tagline ?? null,
        description: insertData.description ?? null,
        story: insertData.story ?? null,
        ingredients: insertData.ingredients ?? null,
        how_to_wear: insertData.how_to_wear ?? null,
        compare_at: insertData.compare_at ?? null,
        cost_price: insertData.cost_price ?? null,
        image_url: insertData.image_url ?? null,
        gallery: insertData.gallery as any,
        sizes: insertData.sizes as any,
        notes: insertData.notes as any,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating product:", error);
      throw new Error(error.message);
    }
    return created;
  });

export const updateAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((data: unknown) => productSchema.extend({ id: z.string() }).parse(data))
  .handler(async ({ data, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { id, ...updateData } = data;

    const { data: updated, error } = await (supabase
      .from("products") as any)
      .update({
        ...updateData,
        family: updateData.family ?? null,
        gender: updateData.gender ?? null,
        concentration: updateData.concentration ?? null,
        tagline: updateData.tagline ?? null,
        description: updateData.description ?? null,
        story: updateData.story ?? null,
        ingredients: updateData.ingredients ?? null,
        how_to_wear: updateData.how_to_wear ?? null,
        compare_at: updateData.compare_at ?? null,
        cost_price: updateData.cost_price ?? null,
        image_url: updateData.image_url ?? null,
        gallery: updateData.gallery as any,
        sizes: updateData.sizes as any,
        notes: updateData.notes as any,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating product:", error);
      throw new Error(error.message);
    }
    return updated;
  });

export const deleteAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      console.error("Error deleting product:", error);
      throw new Error(error.message);
    }
    return { success: true };
  });

export const updateAdminProductStock = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string(), stock: z.number().int().min(0) }).parse(data))
  .handler(async ({ data, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { data: updated, error } = await (supabase
      .from("products") as any)
      .update({
        stock: data.stock,
        sold_out: data.stock <= 0,
      })
      .eq("id", data.id)
      .select("id, stock, sold_out")
      .single();

    if (error) {
      console.error("Error updating product stock:", error);
      throw new Error(error.message);
    }
    return updated;
  });

// ---------------------------------------------------------------------------
// 3. Coupons Management Functions (Guarded by requireAdminAuth)
// ---------------------------------------------------------------------------

export const getAdminCoupons = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching coupons:", error);
      throw new Error(error.message);
    }
    return data || [];
  });

const couponSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2).toUpperCase(),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.number().positive(),
  min_purchase_amount: z.number().nonnegative().optional().nullable(),
  expiry_date: z.string().optional().nullable(),
  usage_limit: z.number().int().positive().optional().nullable(),
  is_active: z.boolean().default(true),
});

export type CouponFormInput = z.infer<typeof couponSchema>;

export const saveAdminCoupon = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((data: unknown) => couponSchema.parse(data))
  .handler(async ({ data, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    if (data.id) {
      const { data: updated, error } = await supabase
        .from("coupons")
        .update({
          code: data.code.trim().toUpperCase(),
          discount_type: data.discount_type,
          discount_value: data.discount_value,
          min_purchase_amount: data.min_purchase_amount ?? 0,
          expiry_date: data.expiry_date || null,
          usage_limit: data.usage_limit || null,
          is_active: data.is_active,
        })
        .eq("id", data.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return updated;
    } else {
      const { data: created, error } = await supabase
        .from("coupons")
        .insert({
          code: data.code.trim().toUpperCase(),
          discount_type: data.discount_type,
          discount_value: data.discount_value,
          min_purchase_amount: data.min_purchase_amount ?? 0,
          expiry_date: data.expiry_date || null,
          usage_limit: data.usage_limit || null,
          is_active: data.is_active,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return created;
    }
  });

export const deleteAdminCoupon = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id, context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

// ---------------------------------------------------------------------------
// 4. Orders Management Functions (Guarded by requireAdminAuth)
// ---------------------------------------------------------------------------

export const getAdminOrders = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
      throw new Error(error.message);
    }
    return data || [];
  });

export const updateAdminOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((data: { id: string; status: string }) => data)
  .handler(async ({ data, context }) => {
    let supabase = await getSupabase().catch(() => null);
    if (!supabase) {
      supabase = context?.supabase;
    }
    if (!supabase) {
      throw new Error("Database client not available");
    }

    const { data: updated, error } = await supabase
      .from("orders")
      .update({ status: data.status })
      .eq("id", data.id)
      .select();

    if (error) {
      console.error("Error updating order status:", error);
      throw new Error(error.message);
    }

    return updated && updated.length > 0 ? updated[0] : { id: data.id, status: data.status };
  });

export const deleteAdminOrder = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id, context }) => {
    let supabase = await getSupabase().catch(() => null);
    if (!supabase) {
      supabase = context?.supabase;
    }
    if (!supabase) {
      throw new Error("Database client not available");
    }
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

// ---------------------------------------------------------------------------
// 5. Customers Management Functions (Guarded by requireAdminAuth)
// ---------------------------------------------------------------------------

export type CustomerSummary = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
};

export const getAdminCustomers = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const supabase = context?.supabase || (await getSupabase());
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching customers from orders:", error);
      throw new Error(error.message);
    }

    const customerMap = new Map<string, CustomerSummary>();

    (orders || []).forEach((o: any) => {
      const key = (o.phone || o.email || o.full_name || "unknown").toLowerCase().trim();
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: key,
          name: o.full_name,
          email: o.email,
          phone: o.phone,
          city: o.city,
          totalOrders: 1,
          totalSpent: Number(o.total) || 0,
          lastOrderDate: o.created_at,
        });
      } else {
        const existing = customerMap.get(key)!;
        existing.totalOrders += 1;
        existing.totalSpent += Number(o.total) || 0;
      }
    });

    return Array.from(customerMap.values());
  });
