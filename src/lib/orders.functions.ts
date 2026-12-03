import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  cleanWhatsAppNumber,
  formatCustomerOrderConfirmationMessage,
  formatStoreOwnerWhatsAppMessage,
  STORE_OWNER_WHATSAPP,
} from "./whatsapp-service";

const orderSchema = z.object({
  orderNumber: z.string().min(1).max(64).optional(),
  orderDate: z.string().max(120).optional(),
  orderStatus: z.string().max(64).optional(),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(8).max(25),
  email: z.string().email().optional().nullable(),
  address: z.string().min(1).max(400),
  city: z.string().min(1).max(100),
  province: z.string().optional().nullable(),
  nearbySign: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        size: z.union([z.number(), z.string()]).optional(),
        qty: z.number().int().positive().max(50),
        price: z.number().nonnegative().max(1000000),
        total: z.number().nonnegative().optional(),
      }),
    )
    .min(1)
    .max(50),
  subtotal: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),
  couponCode: z.string().optional().nullable(),
  codFee: z.number().nonnegative().optional().default(200),
  total: z.number().nonnegative().optional(),
  paymentMethod: z.string().max(80).optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;

async function sendWhatsAppMessage(params: {
  fromNumber: string;
  toNumber: string;
  message: string;
  orderNumber: string;
  recipientType: "admin" | "customer";
}): Promise<{
  delivered: boolean;
  provider: string;
  error?: string;
}> {
  const { fromNumber, toNumber, message, orderNumber, recipientType } = params;

  // 1. Meta WhatsApp Cloud API
  const waToken = process.env["WHATSAPP_ACCESS_TOKEN"];
  const waPhoneId = process.env["WHATSAPP_PHONE_NUMBER_ID"];
  if (waToken && waPhoneId) {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${waToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: toNumber,
          type: "text",
          text: { preview_url: false, body: message },
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        return { delivered: true, provider: "meta-whatsapp-cloud" };
      }
      const errText = await res.text();
      console.error(`[OrderWhatsApp:${recipientType}] Meta Cloud API error:`, res.status, errText);
      return { delivered: false, provider: "meta-whatsapp-cloud", error: `HTTP ${res.status}` };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      console.error(`[OrderWhatsApp:${recipientType}] Meta Cloud API exception:`, msg);
      return { delivered: false, provider: "meta-whatsapp-cloud", error: msg };
    }
  }

  // 2. Twilio WhatsApp API
  const twilioSid = process.env["TWILIO_ACCOUNT_SID"];
  const twilioAuth = process.env["TWILIO_AUTH_TOKEN"];
  const twilioFrom = process.env["TWILIO_WHATSAPP_FROM"] || `+${fromNumber}`;
  if (twilioSid && twilioAuth) {
    try {
      const body = new URLSearchParams({
        From: twilioFrom.startsWith("whatsapp:") ? twilioFrom : `whatsapp:${twilioFrom}`,
        To: `whatsapp:+${toNumber}`,
        Body: message,
      });
      const auth = Buffer.from(`${twilioSid}:${twilioAuth}`).toString("base64");
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        return { delivered: true, provider: "twilio-whatsapp" };
      }
      const errText = await res.text();
      console.error(`[OrderWhatsApp:${recipientType}] Twilio error:`, res.status, errText);
      return { delivered: false, provider: "twilio-whatsapp", error: `HTTP ${res.status}` };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      console.error(`[OrderWhatsApp:${recipientType}] Twilio exception:`, msg);
      return { delivered: false, provider: "twilio-whatsapp", error: msg };
    }
  }

  // 3. CallMeBot WhatsApp API (for admin)
  const callMeBotKey = process.env["CALLMEBOT_API_KEY"];
  if (callMeBotKey && recipientType === "admin") {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(toNumber)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callMeBotKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        return { delivered: true, provider: "callmebot" };
      }
      return { delivered: false, provider: "callmebot", error: `HTTP ${res.status}` };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      console.error(`[OrderWhatsApp:${recipientType}] CallMeBot exception:`, msg);
      return { delivered: false, provider: "callmebot", error: msg };
    }
  }

  // 4. Custom Webhook URL (supports sending from +923160232011 to both admin & customer)
  const webhookUrl = process.env["WHATSAPP_WEBHOOK_URL"];
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientType,
          from: `+${fromNumber}`,
          to: `+${toNumber}`,
          orderNumber,
          message,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        return { delivered: true, provider: "webhook" };
      }
      return { delivered: false, provider: "webhook", error: `HTTP ${res.status}` };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      console.error(`[OrderWhatsApp:${recipientType}] Webhook exception:`, msg);
      return { delivered: false, provider: "webhook", error: msg };
    }
  }

  console.info(
    `[OrderWhatsApp:${recipientType}] Order ${orderNumber} queued (from +${fromNumber} to +${toNumber}):\n${message}`,
  );
  return { delivered: false, provider: "server-log" };
}

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const subtotal = data.subtotal ?? data.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discount = data.discount ?? 0;
    const codFee = data.codFee ?? 200;
    const total = data.total ?? Math.max(0, subtotal - discount + codFee);
    const orderNumber = data.orderNumber || `VAR-${Math.floor(100000 + Math.random() * 900000)}`;

    const notificationData = {
      orderNumber,
      orderDate: data.orderDate,
      orderStatus: data.orderStatus || "Pending",
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      address: data.address,
      city: data.city,
      province: data.province || undefined,
      nearbySign: data.nearbySign,
      notes: data.notes,
      items: data.items,
      subtotal,
      discount,
      couponCode: data.couponCode,
      codFee,
      total,
      paymentMethod: data.paymentMethod || "Cash on Delivery (COD)",
    };

    const ownerMessage = formatStoreOwnerWhatsAppMessage(notificationData);
    const customerMessage = formatCustomerOrderConfirmationMessage(notificationData);

    const adminNumber = (process.env["STORE_OWNER_WHATSAPP"] || STORE_OWNER_WHATSAPP).replace(/[^\d]/g, "");
    const customerNumber = cleanWhatsAppNumber(data.phone);

    const [adminDelivery, customerDelivery] = await Promise.all([
      sendWhatsAppMessage({
        fromNumber: adminNumber,
        toNumber: adminNumber,
        message: ownerMessage,
        orderNumber,
        recipientType: "admin",
      }),
      sendWhatsAppMessage({
        fromNumber: adminNumber,
        toNumber: customerNumber,
        message: customerMessage,
        orderNumber,
        recipientType: "customer",
      }),
    ]);

    return {
      orderNumber,
      total,
      ownerWhatsAppNumber: `+${adminNumber}`,
      customerWhatsAppNumber: `+${customerNumber}`,
      adminDelivered: adminDelivery.delivered,
      customerDelivered: customerDelivery.delivered,
      provider: adminDelivery.provider,
      ownerMessage,
      customerMessage,
    };
  });
