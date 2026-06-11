import type { PrismaClient } from "./generated/prisma/client";
import { getPrisma } from "./db";
import { sendPublicBookingEmails } from "./email";
import { computeSlotEnd, generateAvailabilitySlots, intervalsOverlap } from "./availability";
import { businessDateToUtcRange, getBusinessDateString } from "./dates";
import { createBookingSchema, normalizeOptionalEmail, normalizeOptionalText } from "./validation";

export type CreatePublicBookingResult =
  | {
      ok: true;
      bookingId: string;
    }
  | {
      ok: false;
      code: "VALIDATION_ERROR" | "SERVICE_NOT_FOUND" | "SLOT_UNAVAILABLE" | "SERVER_ERROR";
      message: string;
      fieldErrors?: Record<string, string>;
    };

export async function createPublicBooking(
  rawInput: unknown,
  db: PrismaClient = getPrisma(),
): Promise<CreatePublicBookingResult> {
  const parsed = createBookingSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Sprawdź poprawność danych.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string>,
    };
  }

  const input = parsed.data;
  const startsAt = new Date(input.startsAt);

  try {
    const booking = await db.$transaction(async (tx) => {
      const service = await tx.service.findFirst({
        where: {
          id: input.serviceId,
          isActive: true,
          bookableOnline: true,
          requiresConsultation: false,
        },
        select: {
          id: true,
          name: true,
          durationMinutes: true,
          bufferMinutes: true,
          bookableOnline: true,
          requiresConsultation: true,
        },
      });

      if (!service) {
        return {
          kind: "SERVICE_NOT_FOUND" as const,
        };
      }

      const endsAt = computeSlotEnd(startsAt, service.durationMinutes, service.bufferMinutes);
      const businessDate = getBusinessDateString(startsAt);
      const dayRange = businessDateToUtcRange(businessDate);

      const [workingHours, dayBookings, dayBlockedTimes, conflictingBookings] = await Promise.all([
        tx.workingHour.findMany(),
        tx.booking.findMany({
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
        tx.blockedTime.findMany({
          where: {
            startsAt: { lt: dayRange.endsAt },
            endsAt: { gt: dayRange.startsAt },
          },
          select: {
            startsAt: true,
            endsAt: true,
          },
        }),
        tx.booking.findMany({
          where: {
            status: { in: ["PENDING", "CONFIRMED"] },
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
          },
          select: {
            startsAt: true,
            endsAt: true,
          },
        }),
      ]);

      const availableSlots = generateAvailabilitySlots({
        service,
        date: businessDate,
        workingHours,
        bookings: dayBookings,
        blockedTimes: dayBlockedTimes,
      });

      const requestedSlotIsAvailable = availableSlots.some(
        (slot) => slot.startsAt.getTime() === startsAt.getTime() && slot.endsAt.getTime() === endsAt.getTime(),
      );

      if (!requestedSlotIsAvailable) {
        return {
          kind: "SLOT_UNAVAILABLE" as const,
        };
      }

      if (conflictingBookings.some((existing) => intervalsOverlap({ startsAt, endsAt }, existing))) {
        return {
          kind: "SLOT_UNAVAILABLE" as const,
        };
      }

      const created = await tx.booking.create({
        data: {
          serviceId: service.id,
          clientName: input.clientName,
          clientPhone: input.clientPhone,
          clientEmail: normalizeOptionalEmail(input.clientEmail),
          clientMessage: normalizeOptionalText(input.clientMessage),
          inspirationImageUrl: normalizeOptionalText(input.inspirationImageUrl),
          currentHairImageUrl: normalizeOptionalText(input.currentHairImageUrl),
          startsAt,
          endsAt,
          status: "CONFIRMED",
          source: "PUBLIC",
        },
        select: {
          id: true,
          clientName: true,
          clientPhone: true,
          clientEmail: true,
          clientMessage: true,
          currentHairImageUrl: true,
          inspirationImageUrl: true,
          startsAt: true,
          service: {
            select: {
              name: true,
            },
          },
        },
      });

      return {
        kind: "CREATED" as const,
        bookingId: created.id,
        emailPayload: {
          bookingId: created.id,
          serviceName: created.service.name,
          startsAt: created.startsAt,
          clientName: created.clientName,
          clientPhone: created.clientPhone,
          clientEmail: created.clientEmail,
          clientMessage: created.clientMessage,
          currentHairImageUrl: created.currentHairImageUrl,
          inspirationImageUrl: created.inspirationImageUrl,
        },
      };
    });

    if (booking.kind === "CREATED") {
      try {
        await sendPublicBookingEmails(booking.emailPayload);
      } catch {
        // Email is operationally useful, but a committed booking must remain successful.
      }

      return {
        ok: true,
        bookingId: booking.bookingId,
      };
    }

    if (booking.kind === "SERVICE_NOT_FOUND") {
      return {
        ok: false,
        code: "SERVICE_NOT_FOUND",
        message: "Nie znaleziono wybranej usługi.",
      };
    }

    return {
      ok: false,
      code: "SLOT_UNAVAILABLE",
      message: "Ten termin jest już niedostępny. Wybierz inną godzinę.",
    };
  } catch {
    return {
      ok: false,
      code: "SERVER_ERROR",
      message: "Nie udało się zapisać rezerwacji. Spróbuj ponownie.",
    };
  }
}
