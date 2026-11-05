/**
 * VAROTY — Order Types
 * Centralized order type definitions matching the Supabase `orders` schema.
 */

export type OrderStatus =
  | "pending"
  | "processing"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

/** A single line item inside an order (stored as JSON in orders.items) */
export type OrderItem = {
  slug: string;
  name: string;
  size: number;
  qty: number;
  price: number;
  image?: string;
};

/** Full order row from Supabase */
export type Order = {
  id: string;
  order_number: string;
  created_at: string;
  full_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  province: string;
  nearby_sign: string;
  coupon_code: string | null;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  cod_fee: number;
  total: number;
  status: OrderStatus | string;
};

/** Summary used in order lists and recent-orders widgets */
export type OrderSummary = Pick<
  Order,
  "id" | "order_number" | "full_name" | "total" | "status" | "created_at"
>;

/** Used when creating a new order at checkout */
export type CreateOrderPayload = Omit<Order, "id" | "created_at">;
