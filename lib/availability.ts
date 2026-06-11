import {
  addMinutes,
  businessDateToUtcRange,
  formatBusinessTime,
  getWeekdayForBusinessDate,
  localDateAndMinutesToUtcDate,
} from "./dates";
import { getPrisma } from "./db";

export type BlockingBookingStatus = "PENDING" | "CONFIRMED";

export type ServiceForAvailability = {
  id: string;
  durationMinutes: number;
  bufferMinutes: number;
  bookableOnline?: boolean;
  requiresConsultation?: boolean;
};

export type WorkingHourForAvailability = {
  weekday: number;
  startMinutes: number;
  endMinutes: number;
  isActive: boolean;
};

export type Interval = {
  startsAt: Date;
  endsAt: Date;
};

export type BookingForAvailability = Interval & {
  status: BlockingBookingStatus | "CANCELLED" | "COMPLETED" | "NO_SHOW";
};

export type AvailabilitySlot = {
  startsAt: Date;
  endsAt: Date;
  label: string;
};

export type GenerateAvailabilityInput = {
  service: ServiceForAvailability;
  date: string;
  workingHours: WorkingHourForAvailability[];
  bookings: BookingForAvailability[];
  blockedTimes: Interval[];
  slotIntervalMinutes?: number;
};

export function intervalsOverlap(first: Interval, second: Interval) {
  return first.startsAt < second.endsAt && first.endsAt > second.startsAt;
}

export function bookingBlocksAvailability(booking: BookingForAvailability) {
  return booking.status === "PENDING" || booking.status === "CONFIRMED";
}

export function generateAvailabilitySlots({
  service,
  date,
  workingHours,
  bookings,
  blockedTimes,
  slotIntervalMinutes = 15,
}: GenerateAvailabilityInput) {
  if (service.durationMinutes <= 0) {
    throw new Error("Service duration must be positive.");
  }

  if (service.bufferMinutes < 0) {
    throw new Error("Service buffer must not be negative.");
  }

  if (service.bookableOnline === false || service.requiresConsultation === true) {
    return [];
  }

  if (slotIntervalMinutes <= 0) {
    throw new Error("Slot interval must be positive.");
  }

  const blockingMinutes = service.durationMinutes + service.bufferMinutes;
  const weekday = getWeekdayForBusinessDate(date);
  const dayWorkingHours = workingHours
    .filter((workingHour) => workingHour.isActive && workingHour.weekday === weekday)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  const blockingBookings = bookings.filter(bookingBlocksAvailability);
  const slots: AvailabilitySlot[] = [];

  for (const workingHour of dayWorkingHours) {
    for (
      let startMinutes = workingHour.startMinutes;
      startMinutes + blockingMinutes <= workingHour.endMinutes;
      startMinutes += slotIntervalMinutes
    ) {
      const slot = {
        startsAt: localDateAndMinutesToUtcDate(date, startMinutes),
        endsAt: localDateAndMinutesToUtcDate(date, startMinutes + blockingMinutes),
      };

      const isBlocked =
        blockingBookings.some((booking) => intervalsOverlap(slot, booking)) ||
        blockedTimes.some((blockedTime) => intervalsOverlap(slot, blockedTime));

      if (!isBlocked) {
        slots.push({
          ...slot,
          label: formatBusinessTime(slot.startsAt),
        });
      }
    }
  }

  return slots;
}

export async function getAvailableSlots(serviceId: string, date: string) {
  const prisma = getPrisma();
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      isActive: true,
      bookableOnline: true,
      requiresConsultation: false,
    },
    select: {
      id: true,
      durationMinutes: true,
      bufferMinutes: true,
      bookableOnline: true,
      requiresConsultation: true,
    },
  });

  if (!service) {
    return [];
  }

  const dayRange = businessDateToUtcRange(date);
  const [workingHours, bookings, blockedTimes] = await Promise.all([
    prisma.workingHour.findMany(),
    prisma.booking.findMany({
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
    prisma.blockedTime.findMany({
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

  return generateAvailabilitySlots({
    service,
    date,
    workingHours,
    bookings,
    blockedTimes,
  });
}

export function computeSlotEnd(startsAt: Date, durationMinutes: number, bufferMinutes = 0) {
  return addMinutes(startsAt, durationMinutes + bufferMinutes);
}
