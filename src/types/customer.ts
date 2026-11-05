/**
 * VAROTY — Customer Types
 * Centralized customer and profile type definitions.
 * Matches the Supabase `profiles` table schema.
 */

export type UserRole = "admin" | "customer";

/** Profile row from Supabase `profiles` table */
export type Profile = {
  id: string;
  user_id: string;
  role: UserRole;
  email: string | null;
  full_name: string | null;
  phone?: string | null;
  created_at?: string;
};

/** Public-facing customer view (excludes admin-only fields) */
export type CustomerSummary = {
  id: string;
  full_name: string;
  email: string | null;
  phone?: string | null;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
};

/** Address stored during checkout */
export type ShippingAddress = {
  full_name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  province: string;
  nearby_sign: string;
};

/**
 * Admin-only full customer view with order history.
 * Never expose financial_transactions or admin data through this type.
 */
export type CustomerDetail = CustomerSummary & {
  orders: Array<{
    id: string;
    order_number: string;
    total: number;
    status: string;
    created_at: string;
  }>;
  addresses: ShippingAddress[];
};
