import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  formatStoreOwnerWhatsAppMessage,
  formatCustomerWhatsAppMessage,
  generateWhatsAppUrl,
  STORE_OWNER_WHATSAPP,
} from "./whatsapp-service";

const orderSchema = z.object({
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
      }),
    )
    .min(1)
    .max(50),
  subtotal: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),
  couponCode: z.string().optional().nullable(),
  codFee: z.number().nonnegative().optional().default(200),
  total: z.number().nonnegative().optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const subtotal = data.subtotal ?? data.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discount = data.discount ?? 0;
    const codFee = data.codFee ?? 200;
    const total = data.total ?? Math.max(0, subtotal - discount + codFee);
    const orderNumber = `VAR-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderPayload = {
      orderNumber,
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
      paymentMethod: "Cash on Delivery (COD)",
    };

    const ownerMessage = formatStoreOwnerWhatsAppMessage(orderPayload);
    const customerMessage = formatCustomerWhatsAppMessage(orderPayload);
    const ownerWhatsAppUrl = generateWhatsAppUrl(STORE_OWNER_WHATSAPP, ownerMessage);
    const customerWhatsAppUrl = generateWhatsAppUrl(data.phone, customerMessage);

    return {
      orderNumber,
      total,
      ownerWhatsAppNumber: "+923160232011",
      ownerWhatsAppUrl,
      customerWhatsAppUrl,
      ownerMessage,
    };
  });
