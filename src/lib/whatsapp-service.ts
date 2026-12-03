/**
 * VAROTY Luxury Fragrances — Automated Order Confirmation Service
 * Admin WhatsApp: +92 316 0232011 (923160232011)
 */

export const STORE_OWNER_WHATSAPP = "923160232011";
export const STORE_OWNER_DISPLAY_PHONE = "+92 316 0232011";

export interface OrderItemDetail {
  name: string;
  size?: number | string | undefined;
  qty: number;
  price: number;
  total?: number | undefined;
}

export interface OrderNotificationData {
  orderNumber: string;
  orderDate?: string | undefined;
  orderStatus?: string | undefined;
  fullName: string;
  phone: string;
  email?: string | null | undefined;
  address: string;
  city: string;
  province?: string | undefined;
  nearbySign?: string | null | undefined;
  notes?: string | null | undefined;
  items: OrderItemDetail[];
  subtotal: number;
  discount?: number | undefined;
  couponCode?: string | null | undefined;
  codFee?: number | undefined;
  total: number;
  paymentMethod?: string | undefined;
}

/**
 * Standardizes international phone number for WhatsApp (digits only, e.g. 923160232011)
 */
export function cleanWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/[^\d]/g, "");
  if (cleaned.startsWith("03")) {
    cleaned = "92" + cleaned.slice(1);
  }
  return cleaned || STORE_OWNER_WHATSAPP;
}

/**
 * Formats a clean, plain-text WhatsApp confirmation message for the Admin (+92 316 0232011).
 * Contains NO icons and NO extra symbols.
 */
export function formatStoreOwnerWhatsAppMessage(data: OrderNotificationData): string {
  const dateStr =
    data.orderDate ||
    new Date().toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const statusStr = data.orderStatus || "Pending";

  const formattedItems = data.items
    .map((item, idx) => {
      const sizeStr = item.size ? ` (${item.size}ml)` : "";
      const itemTotal = (item.total ?? item.price * item.qty).toLocaleString("en-PK");
      return `${idx + 1}. ${item.name}${sizeStr} - Qty: ${item.qty} x PKR ${item.price.toLocaleString("en-PK")} = PKR ${itemTotal}`;
    })
    .join("\n");

  const addressDetails = [data.address, data.city, data.province].filter(Boolean).join(", ");

  const lines: string[] = [
    "VAROTY LUXURY FRAGRANCES - NEW ORDER CONFIRMATION",
    "",
    `Order ID: ${data.orderNumber}`,
    `Date: ${dateStr}`,
    `Order Status: ${statusStr}`,
    "",
    "CUSTOMER DETAILS",
    `Name: ${data.fullName}`,
    `Email: ${data.email || "N/A"}`,
    `Phone: ${data.phone}`,
    `Delivery Address: ${addressDetails}`,
    `Landmark / Sign: ${data.nearbySign || "N/A"}`,
  ];

  if (data.notes) {
    lines.push(`Notes: ${data.notes}`);
  }

  lines.push(
    "",
    "ITEMS",
    formattedItems,
    "",
    "FINANCIAL BREAKDOWN",
    `Subtotal: PKR ${data.subtotal.toLocaleString("en-PK")}`,
  );

  if (data.discount && data.discount > 0) {
    const couponLabel = data.couponCode ? ` (${data.couponCode})` : "";
    lines.push(`Discount${couponLabel}: -PKR ${data.discount.toLocaleString("en-PK")}`);
  }

  lines.push(
    `Shipping (COD): PKR ${(data.codFee ?? 200).toLocaleString("en-PK")}`,
    `Total Payable: PKR ${data.total.toLocaleString("en-PK")}`,
    `Payment Method: ${data.paymentMethod || "Cash on Delivery (COD)"}`,
  );

  return lines.join("\n");
}

/**
 * Formats a clean, plain-text WhatsApp order confirmation message sent from
 * Admin WhatsApp (+92 316 0232011) to the customer's WhatsApp number.
 * Contains NO icons and NO extra symbols.
 */
export function formatCustomerOrderConfirmationMessage(data: OrderNotificationData): string {
  const dateStr =
    data.orderDate ||
    new Date().toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const formattedItems = data.items
    .map((item, idx) => {
      const sizeStr = item.size ? ` (${item.size}ml)` : "";
      const itemTotal = (item.total ?? item.price * item.qty).toLocaleString("en-PK");
      return `${idx + 1}. ${item.name}${sizeStr} - Qty: ${item.qty} x PKR ${item.price.toLocaleString("en-PK")} = PKR ${itemTotal}`;
    })
    .join("\n");

  const addressDetails = [data.address, data.city, data.province].filter(Boolean).join(", ");

  const lines: string[] = [
    "VAROTY LUXURY FRAGRANCES - ORDER CONFIRMATION",
    `Sent from VAROTY Official (${STORE_OWNER_DISPLAY_PHONE})`,
    "",
    `Order ID: ${data.orderNumber}`,
    `Date: ${dateStr}`,
    "",
    "CUSTOMER DETAILS",
    `Name: ${data.fullName}`,
    `Email: ${data.email || "N/A"}`,
    `Phone: ${data.phone}`,
    `Delivery Address: ${addressDetails}`,
    `Landmark / Sign: ${data.nearbySign || "N/A"}`,
    "",
    "ITEMS",
    formattedItems,
    "",
    "FINANCIAL BREAKDOWN",
    `Subtotal: PKR ${data.subtotal.toLocaleString("en-PK")}`,
  ];

  if (data.discount && data.discount > 0) {
    const couponLabel = data.couponCode ? ` (${data.couponCode})` : "";
    lines.push(`Discount${couponLabel}: -PKR ${data.discount.toLocaleString("en-PK")}`);
  }

  lines.push(
    `Shipping (COD): PKR ${(data.codFee ?? 200).toLocaleString("en-PK")}`,
    `Total Payable: PKR ${data.total.toLocaleString("en-PK")}`,
    `Payment Method: ${data.paymentMethod || "Cash on Delivery (COD)"}`,
  );

  return lines.join("\n");
}

/**
 * Generates direct WhatsApp click-to-chat URL (for customer support links only)
 */
export function generateWhatsAppUrl(phone: string, text: string): string {
  const cleanedPhone = cleanWhatsAppNumber(phone);
  return `https://api.whatsapp.com/send?phone=${cleanedPhone}&text=${encodeURIComponent(text)}`;
}
