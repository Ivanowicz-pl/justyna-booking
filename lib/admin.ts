import { z } from "zod";

import type { PrismaClient } from "./generated/prisma/client";
import { getAdminSession } from "./auth";
import { computeSlotEnd, generateAvailabilitySlots, intervalsOverlap } from "./availability";
import { businessDateToUtcRange, getBusinessDateString } from "./dates";

export const bookingStatusSchema = z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]);

export const servicePayloadSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().max(1200).nullable().optional(),
  durationMinutes: z.coerce.number().int().positive().max(720),
  bufferMinutes: z.coerce.number().int().min(0).max(240),
  priceFromCents: z.coerce.number().int().min(0),
  bookableOnline: z.boolean(),
  requiresConsultation: z.boolean(),
  consultationMessage: z.string().trim().max(800).nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.boolean(),
});

export const workingHourPayloadSchema = z
  .object({
    id: z.string().min(1).optional(),
    weekday: z.coerce.number().int().min(0).max(6),
    startMinutes: z.coerce.number().int().min(0).max(1439),
    endMinutes: z.coerce.number().int().min(1).max(1440),
    isActive: z.boolean(),
  })
  .refine((value) => value.startMinutes < value.endMinutes, {
    message: "Godzina rozpoczęcia musi być wcześniejsza niż zakończenia.",
    path: ["endMinutes"],
  });

export const blockedTimePayloadSchema = z
  .object({
    id: z.string().min(1).optional(),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime(),
    reason: z.string().trim().max(300).nullable().optional(),
  })
  .refine((value) => new Date(value.startsAt) < new Date(value.endsAt), {
    message: "Początek blokady musi być wcześniejszy niż koniec.",
    path: ["endsAt"],
  });

export const adminBookingCreateSchema = z.object({
  serviceId: z.string().min(1),
  startsAt: z.string().datetime(),
  clientName: z.string().trim().min(2).max(120),
  clientPhone: z.string().trim().min(6).max(40),
  clientEmail: z.string().trim().email().nullable().optional().or(z.literal("")),
  clientMessage: z.string().trim().max(1000).nullable().optional(),
  currentHairImageUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  inspirationImageUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  adminNote: z.string().trim().max(2000).nullable().optional(),
  colorFormulaNote: z.string().trim().max(3000).nullable().optional(),
});

export const adminBookingPatchSchema = z.object({
  id: z.string().min(1),
  status: bookingStatusSchema.optional(),
  adminNote: z.string().trim().max(2000).nullable().optional(),
  colorFormulaNote: z.string().trim().max(3000).nullable().optional(),
});

type AdminDb = Pick<PrismaClient, "service" | "workingHour" | "booking" | "blockedTime">;

export function cleanOptionalText(value: string | null | undefined) {
  return value && value.length > 0 ? value : null;
}

export function jsonError(code: string, message: string, status = 400, fieldErrors?: unknown) {
  return Response.json({ ok: false, code, message, fieldErrors }, { status });
}

export async function requireAdminForApi() {
  const admin = await getAdminSession();

  if (!admin) {
    return {
      ok: false as const,
      response: jsonError("UNAUTHORIZED", "Brak dostępu do panelu.", 401),
    };
  }

  return { ok: true as const, admin };
}

export function minutesOverlap(firstStart: number, firstEnd: number, secondStart: number, secondEnd: number) {
  return firstStart < secondEnd && firstEnd > secondStart;
}

export async function assertWorkingHourDoesNotOverlap(
  db: AdminDb,
  input: { weekday: number; startMinutes: number; endMinutes: number; isActive: boolean },
  excludeId?: string,
) {
  if (!input.isActive) {
    return;
  }

  const existingIntervals = await db.workingHour.findMany({
    where: {
      weekday: input.weekday,
      isActive: true,
      id: excludeId ? { not: excludeId } : undefined,
    },
    select: {
      startMinutes: true,
      endMinutes: true,
    },
  });

  if (
    existingIntervals.some((interval) =>
      minutesOverlap(input.startMinutes, input.endMinutes, interval.startMinutes, interval.endMinutes),
    )
  ) {
    throw new Error("Przedział nakłada się na istniejące godziny pracy dla tego dnia.");
  }
}

export async function getBlockedTimeBookingOverlapCount(
  db: AdminDb,
  interval: { startsAt: Date; endsAt: Date },
  excludeBlockedTimeId?: string,
) {
  void excludeBlockedTimeId;

  return db.booking.count({
    where: {
      status: { in: ["PENDING", "CONFIRMED"] },
      startsAt: { lt: interval.endsAt },
      endsAt: { gt: interval.startsAt },
    },
  });
}

export async function assertAdminSlotAvailable(db: AdminDb, serviceId: string, startsAt: Date) {
  const service = await db.service.findUnique({
    where: { id: serviceId },
    select: {
      id: true,
      durationMinutes: true,
      bufferMinutes: true,
      bookableOnline: true,
      requiresConsultation: true,
    },
  });

  if (!service) {
    throw new Error("Nie znaleziono usługi.");
  }

  const endsAt = computeSlotEnd(startsAt, service.durationMinutes, service.bufferMinutes);
  const date = getBusinessDateString(startsAt);
  const dayRange = businessDateToUtcRange(date);
  const [workingHours, bookings, blockedTimes] = await Promise.all([
    db.workingHour.findMany(),
    db.booking.findMany({
      where: {
        startsAt: { lt: dayRange.endsAt },
        endsAt: { gt: dayRange.startsAt },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
      select: {
        startsAt: true,
        endsAt: true,
        status: true,
      },
    }),
    db.blockedTime.findMany({
      where: {
        startsAt: { lt: dayRange.endsAt },
        endsAt: { gt: dayRange.startsAt },
      },
      select: {
        startsAt: true,
        endsAt: true,
      },
    }),
  ]);

  const slots = generateAvailabilitySlots({
    service: {
      ...service,
      bookableOnline: true,
      requiresConsultation: false,
    },
    date,
    workingHours,
    bookings,
    blockedTimes,
  });
  const requestedSlot = { startsAt, endsAt };
  const isListed = slots.some(
    (slot) => slot.startsAt.getTime() === startsAt.getTime() && slot.endsAt.getTime() === endsAt.getTime(),
  );
  const overlaps =
    bookings.some((booking) => intervalsOverlap(requestedSlot, booking)) ||
    blockedTimes.some((blockedTime) => intervalsOverlap(requestedSlot, blockedTime));

  if (!isListed || overlaps) {
    throw new Error("Termin jest niedostępny.");
  }

  return { service, endsAt };
}
