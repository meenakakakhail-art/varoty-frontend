/**
 * VAROTY Luxury Fragrances — Automated WhatsApp Notification Service
 * Store Owner: +92 316 0232011 (923160232011)
 */

export const STORE_OWNER_WHATSAPP = "923160232011";
export const STORE_OWNER_DISPLAY_PHONE = "+92 316 0232011";

export interface OrderItemDetail {
  name: string;
  size?: number | string;
  qty: number;
  price: number;
  total?: number;
}

export interface OrderNotificationData {
  orderNumber: string;
  orderDate?: string;
  fullName: string;
  phone: string;
  email?: string | null;
  address: string;
  city: string;
  province?: string;
  nearbySign?: string | null;
  notes?: string | null;
  items: OrderItemDetail[];
  subtotal: number;
  discount?: number;
  couponCode?: string | null;
  codFee?: number;
  total: number;
  paymentMethod?: string;
}

/**
 * Standardizes international phone number for WhatsApp links (digits only, e.g. 923160232011)
 */
export function cleanWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/[^\d]/g, "");
  // If Pakistani domestic format (0300...), convert to international 92300...
  if (cleaned.startsWith("03")) {
    cleaned = "92" + cleaned.slice(1);
  }
  return cleaned || STORE_OWNER_WHATSAPP;
}

/**
 * Formats a comprehensive, professional WhatsApp message for the Store Owner (+923160232011)
 */
export function formatStoreOwnerWhatsAppMessage(data: OrderNotificationData): string {
  const dateStr = data.orderDate || new Date().toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const formattedItems = data.items
    .map((item, idx) => {
      const sizeStr = item.size ? ` (${item.size}ml)` : "";
      const itemTotal = (item.total ?? item.price * item.qty).toLocaleString("en-PK");
      return `${idx + 1}. *${item.name}*${sizeStr}\n   • Qty: ${item.qty} × PKR ${item.price.toLocaleString("en-PK")} = *PKR ${itemTotal}*`;
    })
    .join("\n\n");

  const addressDetails = [
    data.address,
    data.city,
    data.province,
  ].filter(Boolean).join(", ");

  let msg = `👑 *VAROTY LUXURY FRAGRANCES — NEW ORDER RECEIVED*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🆔 *Order ID:* #${data.orderNumber}\n`;
  msg += `📅 *Date:* ${dateStr}\n`;
  msg += `📦 *Order Status:* Confirmed / Pending Dispatch\n\n`;

  msg += `👤 *CUSTOMER DETAILS*\n`;
  msg += `• *Name:* ${data.fullName}\n`;
  msg += `• *Phone:* ${data.phone}\n`;
  if (data.email) msg += `• *Email:* ${data.email}\n`;
  msg += `• *Delivery Address:* ${addressDetails}\n`;
  if (data.nearbySign) msg += `• *Landmark / Sign:* ${data.nearbySign}\n`;
  if (data.notes) msg += `• *Customer Notes:* ${data.notes}\n`;

  msg += `\n🛍️ *ITEMS ORDERED*\n`;
  msg += `${formattedItems}\n`;

  msg += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💳 *FINANCIAL BREAKDOWN*\n`;
  msg += `• *Subtotal:* PKR ${data.subtotal.toLocaleString("en-PK")}\n`;
  if (data.discount && data.discount > 0) {
    const couponLabel = data.couponCode ? ` (${data.couponCode})` : "";
    msg += `• *Coupon Discount:* -PKR ${data.discount.toLocaleString("en-PK")}${couponLabel}\n`;
  }
  msg += `• *Shipping (COD):* PKR ${(data.codFee ?? 200).toLocaleString("en-PK")}\n`;
  msg += `💰 *TOTAL PAYABLE:* *PKR ${data.total.toLocaleString("en-PK")}*\n`;
  msg += `📦 *Payment Method:* *${data.paymentMethod || "Cash on Delivery (COD)"}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `⚡ *Action Required:* Please verify inventory stock and arrange courier dispatch.`;

  return msg;
}

/**
 * Formats a friendly confirmation message for the customer
 */
export function formatCustomerWhatsAppMessage(data: OrderNotificationData): string {
  let msg = `👑 *VAROTY LUXURY FRAGRANCES*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `Dear *${data.fullName}*,\n\n`;
  msg += `Thank you for choosing *VAROTY*. Your luxury fragrance order has been successfully confirmed!\n\n`;
  msg += `🆔 *Order Number:* #${data.orderNumber}\n`;
  msg += `🛍️ *Total Items:* ${data.items.reduce((s, i) => s + i.qty, 0)} item(s)\n`;
  msg += `💰 *Total Amount:* PKR ${data.total.toLocaleString("en-PK")} (${data.paymentMethod || "Cash on Delivery"})\n`;
  msg += `🚚 *Estimated Delivery:* 2–4 business days across Pakistan\n\n`;
  msg += `📍 *Shipping to:*\n${data.address}, ${data.city}\n\n`;
  msg += `If you have any questions or delivery instructions, simply reply to this message or contact our official concierge at *${STORE_OWNER_DISPLAY_PHONE}*.\n\n`;
  msg += `*VAROTY | Pure Luxury Sensations*`;

  return msg;
}

/**
 * Generates direct WhatsApp click-to-chat URL
 */
export function generateWhatsAppUrl(phone: string, text: string): string {
  const cleanedPhone = cleanWhatsAppNumber(phone);
  return `https://api.whatsapp.com/send?phone=${cleanedPhone}&text=${encodeURIComponent(text)}`;
}

/**
 * Generates WhatsApp URL specifically targeting the Store Owner (+923160232011)
 */
export function generateStoreOwnerOrderWhatsAppUrl(data: OrderNotificationData): string {
  const message = formatStoreOwnerWhatsAppMessage(data);
  return generateWhatsAppUrl(STORE_OWNER_WHATSAPP, message);
}

/**
 * Automatically triggers WhatsApp messaging for the store owner and customer
 */
export async function dispatchOrderWhatsAppNotification(data: OrderNotificationData): Promise<{
  ownerUrl: string;
  customerUrl: string;
  ownerMessage: string;
}> {
  const ownerMessage = formatStoreOwnerWhatsAppMessage(data);
  const customerMessage = formatCustomerWhatsAppMessage(data);

  const ownerUrl = generateWhatsAppUrl(STORE_OWNER_WHATSAPP, ownerMessage);
  const customerUrl = generateWhatsAppUrl(data.phone, customerMessage);

  // Optional: Also notify backend logging endpoint
  try {
    await fetch("/api/orders/whatsapp-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: data.orderNumber,
        ownerPhone: STORE_OWNER_WHATSAPP,
        customerPhone: data.phone,
        message: ownerMessage,
      }),
    }).catch(() => null);
  } catch {
    // Non-blocking
  }

  return {
    ownerUrl,
    customerUrl,
    ownerMessage,
  };
}

