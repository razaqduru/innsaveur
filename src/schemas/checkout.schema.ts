import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{9,15}$/, "Enter a valid phone number");

const deliveryAddressSchema = z.object({
  recipientName: z.string().trim().min(2, "Recipient name is required"),

  phoneNumber: phoneSchema,

  address: z.string().trim().min(5, "Enter a complete delivery address"),

  city: z.string().trim().min(2, "City is required"),

  region: z.string().trim().min(2, "Region is required"),

  latitude: z.number().optional(),

  longitude: z.number().optional(),

  deliveryInstructions: z.string().max(500).optional(),
});

const tableServiceSchema = z.object({
  tableNumber: z.string().trim().min(1, "Table number is required"),

  guestName: z.string().trim().optional(),

  phoneNumber: phoneSchema,

  instructions: z.string().max(500).optional(),
});

export const checkoutSchema = z.discriminatedUnion("fulfillmentType", [
  z.object({
    fulfillmentType: z.literal("delivery"),
    delivery: deliveryAddressSchema,
  }),

  z.object({
    fulfillmentType: z.literal("table_service"),
    tableService: tableServiceSchema,
  }),
]);

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
