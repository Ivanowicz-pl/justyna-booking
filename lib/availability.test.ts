import { describe, expect, it } from "vitest";

import { generateAvailabilitySlots, intervalsOverlap } from "./availability";
import { localDateAndMinutesToUtcDate } from "./dates";

const monday = "2026-06-15";

const defaultWorkingHours = [
  {
    weekday: 1,
    startMinutes: 9 * 60,
    endMinutes: 10 * 60,
    isActive: true,
  },
];

function service(durationMinutes: number, bufferMinutes = 0) {
  return {
    id: "service-1",
    durationMinutes,
    bufferMinutes,
  };
}

function interval(date: string, startMinutes: number, endMinutes: number) {
  return {
    startsAt: localDateAndMinutesToUtcDate(date, startMinutes),
    endsAt: localDateAndMinutesToUtcDate(date, endMinutes),
  };
}

describe("generateAvailabilitySlots", () => {
  it("generates slots inside active working hours using service duration", () => {
    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:00", "09:15", "09:30"]);
  });

  it("removes slots that overlap blocked time", () => {
    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: [
        {
          weekday: 1,
          startMinutes: 9 * 60,
          endMinutes: 11 * 60,
          isActive: true,
        },
      ],
      bookings: [],
      blockedTimes: [interval(monday, 9 * 60 + 15, 9 * 60 + 45)],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:45", "10:00", "10:15", "10:30"]);
  });

  it("removes slots that overlap pending or confirmed bookings", () => {
    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [
        {
          ...interval(monday, 9 * 60 + 15, 9 * 60 + 45),
          status: "CONFIRMED",
        },
      ],
      blockedTimes: [],
    });

    expect(slots).toHaveLength(0);
  });

  it("allows adjacent bookings when one end equals the next start", () => {
    const existing = interval(monday, 9 * 60, 9 * 60 + 30);
    const requested = interval(monday, 9 * 60 + 30, 10 * 60);

    expect(intervalsOverlap(existing, requested)).toBe(false);

    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [
        {
          ...existing,
          status: "CONFIRMED",
        },
      ],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:30"]);
  });

  it("does not let cancelled bookings block availability", () => {
    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [
        {
          ...interval(monday, 9 * 60, 9 * 60 + 30),
          status: "CANCELLED",
        },
      ],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:00", "09:15", "09:30"]);
  });

  it("uses variable service duration when generating slots", () => {
    const slots = generateAvailabilitySlots({
      service: service(60),
      date: monday,
      workingHours: [
        {
          weekday: 1,
          startMinutes: 9 * 60,
          endMinutes: 10 * 60 + 30,
          isActive: true,
        },
      ],
      bookings: [],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:00", "09:15", "09:30"]);
  });

  it("only returns long coloring slots that fully fit inside working hours", () => {
    const slots = generateAvailabilitySlots({
      service: service(120),
      date: monday,
      workingHours: [
        {
          weekday: 1,
          startMinutes: 15 * 60,
          endMinutes: 17 * 60,
          isActive: true,
        },
      ],
      bookings: [],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["15:00"]);
  });

  it("uses service buffer when blocking slot length", () => {
    const slots = generateAvailabilitySlots({
      service: service(30, 15),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [],
      blockedTimes: [],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:00", "09:15"]);
    expect(slots[0]?.endsAt).toEqual(localDateAndMinutesToUtcDate(monday, 9 * 60 + 45));
  });

  it("does not show slots for consultation-only services", () => {
    const slots = generateAvailabilitySlots({
      service: {
        ...service(30),
        requiresConsultation: true,
      },
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [],
      blockedTimes: [],
    });

    expect(slots).toEqual([]);
  });

  it("does not show slots for services that are not bookable online", () => {
    const slots = generateAvailabilitySlots({
      service: {
        ...service(30),
        bookableOnline: false,
      },
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [],
      blockedTimes: [],
    });

    expect(slots).toEqual([]);
  });

  it("removes all slots for a fully blocked day", () => {
    const slots = generateAvailabilitySlots({
      service: service(30),
      date: monday,
      workingHours: defaultWorkingHours,
      bookings: [],
      blockedTimes: [interval(monday, 0, 24 * 60)],
    });

    expect(slots).toEqual([]);
  });
});
