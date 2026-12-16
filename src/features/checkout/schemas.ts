import { z } from "zod";

export const cartLineSchema = z.object({
  menuItemId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
  optionIds: z.array(z.string().uuid()).default([]),
  notes: z.string().max(200).optional(),
});

export const checkoutSchema = z.object({
  type: z.enum(["dine_in", "takeaway", "delivery"]),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(9).max(20),
  tableNumber: z.string().max(20).optional(),
  notes: z.string().max(500).optional(),
  paymentIntent: z.enum(["cash", "telebirr", "cbe"]),
  dispatchPreference: z.enum(["cafe_first", "partner_only"]).optional(),
  lines: z.array(cartLineSchema).min(1),
  delivery: z
    .object({
      lat: z.number(),
      lng: z.number(),
      landmarkNote: z.string().min(3).max(500),
      addressLabel: z.string().max(80).optional(),
    })
    .optional(),
});

export const deliveryQuoteSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});