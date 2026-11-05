import { supabase } from "@/integrations/supabase/client";

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";

export interface TrackedOrderItem {
  slug?: string;
  name: string;
  size?: number | string;
  qty: number;
  price: number;
  total: number;
  image?: string;
}

export interface TrackedOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  rawStatus: string;
  createdAt: string;
  fullName: string;
  city: string;
  province: string;
  address: string;
  items: TrackedOrderItem[];
  subtotal: number;
  codFee: number;
  total: number;
  notes?: string | null;
  estimatedDelivery?: string;
}

/**
 * Normalizes any status string into one of the 5 canonical statuses:
 * Pending, Processing, Shipped, Delivered, Cancelled.
 */
export function normalizeOrderStatus(rawStatus?: string | null): OrderStatus {
  if (!rawStatus) return "Pending";
  const s = rawStatus.toLowerCase().trim();

  if (s === "cancelled" || s === "canceled") return "Cancelled";
  if (s === "delivered") return "Delivered";
  if (s === "shipped" || s === "in_transit" || s === "dispatched") return "Shipped";
  if (s === "processing" || s === "pending_formulation" || s === "in_production" || s === "confirmed") return "Processing";
  return "Pending";
}

/**
 * Look up an order from Supabase by order number and optional phone / email.
 */
export async function fetchOrderForTracking(
  orderNumberInput: string,
  contactInput?: string
): Promise<{ order: TrackedOrder | null; error?: string }> {
  try {
    const cleanNum = orderNumberInput.trim().toUpperCase();
    if (!cleanNum) {
      return { order: null, error: "Please enter a valid order number." };
    }

    // Try exact match or match with / without VAR- prefix
    const variations = [cleanNum];
    if (cleanNum.startsWith("VAR-")) {
      variations.push(cleanNum.replace("VAR-", ""));
    } else {
      variations.push(`VAR-${cleanNum}`);
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .in("order_number", variations);

    if (error) {
      console.error("Tracking query error:", error);
      return { order: null, error: "Could not retrieve order details. Please try again." };
    }

    if (!data || data.length === 0) {
      return {
        order: null,
        error: `No order found matching "${orderNumberInput}". Please check the order reference on your confirmation message.`,
      };
    }

    let matchingOrder = data[0];
    if (!matchingOrder) {
      return {
        order: null,
        error: `No order found matching "${orderNumberInput}". Please check the order reference on your confirmation message.`,
      };
    }

    // Optional phone or email verification if provided
    if (contactInput && contactInput.trim()) {
      const cleanContact = contactInput.trim().toLowerCase().replace(/[\s\-]/g, "");
      const matched = data.find((o) => {
        const orderPhone = (o.phone || "").replace(/[\s\-]/g, "");
        const orderEmail = (o.email || "").toLowerCase().trim();
        return orderPhone.includes(cleanContact) || orderEmail === cleanContact;
      });

      if (!matched) {
        return {
          order: null,
          error: "Order found, but the phone number / email does not match our records for this order.",
        };
      }
      matchingOrder = matched;
    }

    const currentOrder = matchingOrder;
    const normalizedStatus = normalizeOrderStatus(currentOrder.status);

    // Calculate estimated delivery
    const createdDate = new Date(currentOrder.created_at || Date.now());
    const estDate = new Date(createdDate);
    estDate.setDate(estDate.getDate() + 4);
    const estimatedDelivery = estDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const items: TrackedOrderItem[] = Array.isArray(currentOrder.items)
      ? currentOrder.items.map((it: any) => ({
          slug: it.slug,
          name: it.name || "VAROTY Fragrance",
          size: it.size,
          qty: it.qty || 1,
          price: Number(it.price) || 0,
          total: Number(it.total) || Number(it.price) || 0,
          image: it.image,
        }))
      : [];

    const tracked: TrackedOrder = {
      id: currentOrder.id,
      orderNumber: currentOrder.order_number,
      status: normalizedStatus,
      rawStatus: currentOrder.status || "pending",
      createdAt: currentOrder.created_at,
      fullName: currentOrder.full_name || "Valued Client",
      city: currentOrder.city || "",
      province: currentOrder.province || "",
      address: currentOrder.address || "",
      items,
      subtotal: Number(currentOrder.subtotal) || 0,
      codFee: Number(currentOrder.cod_fee) || 200,
      total: Number(currentOrder.total) || 0,
      notes: currentOrder.notes,
      estimatedDelivery,
    };

    return { order: tracked };
  } catch (err: any) {
    console.error("Order tracking error:", err);
    return { order: null, error: err.message || "An unexpected error occurred while tracking your order." };
  }
}
