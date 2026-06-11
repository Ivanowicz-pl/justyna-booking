import { z } from "zod";

import { isValidBusinessDateString } from "./dates";

export const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  startsAt: z.string().datetime(),
  clientName: z.string().trim().min(2).max(120),
  clientPhone: z.string().trim().min(6).max(40),
  clientEmail: z.string().trim().email().optional().or(z.literal("")),
  clientMessage: z.string().trim().max(1000).optional(),
  inspirationImageUrl: z.string().trim().url().optional().or(z.literal("")),
  currentHairImageUrl: z.string().trim().url().optional().or(z.literal("")),
  consentAccepted: z.literal(true),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const availabilityRequestSchema = z.object({
  serviceId: z.string().min(1),
  date: z.string().refine(isValidBusinessDateString, "Date must be YYYY-MM-DD."),
});

export type AvailabilityRequestInput = z.infer<typeof availabilityRequestSchema>;

export function normalizeOptionalEmail(email: string | undefined) {
  return email && email.length > 0 ? email : null;
}

export function normalizeOptionalText(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}
