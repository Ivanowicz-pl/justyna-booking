"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  assertAdminSlotAvailable,
  assertWorkingHourDoesNotOverlap,
  cleanOptionalText,
  getBlockedTimeBookingOverlapCount,
} from "@/lib/admin";
import { clearAdminSession, requireAdmin, setAdminSession, verifyPassword } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { localDateAndTimeInputToUtcDate, timeInputToMinutes } from "@/lib/dates";

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function optionalStringValue(formData: FormData, key: string) {
  const value = stringValue(formData, key);

  return value.length > 0 ? value : null;
}

function intValue(formData: FormData, key: string) {
  const value = Number(stringValue(formData, key));

  if (!Number.isInteger(value)) {
    throw new Error(`Invalid integer field: ${key}`);
  }

  return value;
}

export async function loginAction(formData: FormData) {
  const email = stringValue(formData, "email").toLowerCase();
  const password = stringValue(formData, "password");
  const prisma = getPrisma();
  let admin: { id: string; email: string; passwordHash: string } | null;

  try {
    admin = await prisma.adminUser.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
      },
    });
  } catch {
    redirect("/admin/login?error=server");
  }

  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    redirect("/admin/login?error=1");
  }

  await setAdminSession(admin);
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function createServiceAction(formData: FormData) {
  await requireAdmin();

  await getPrisma().service.create({
    data: {
      name: stringValue(formData, "name"),
      description: optionalStringValue(formData, "description"),
      durationMinutes: intValue(formData, "durationMinutes"),
      bufferMinutes: intValue(formData, "bufferMinutes"),
      priceFromCents: Math.round(Number(stringValue(formData, "priceFromPln")) * 100),
      bookableOnline: formData.get("bookableOnline") === "on",
      requiresConsultation: formData.get("requiresConsultation") === "on",
      consultationMessage: optionalStringValue(formData, "consultationMessage"),
      displayOrder: intValue(formData, "displayOrder"),
      isActive: formData.get("isActive") === "on",
    },
  });

  revalidatePath("/admin/services");
}

export async function updateServiceAction(formData: FormData) {
  await requireAdmin();

  const id = stringValue(formData, "id");

  await getPrisma().service.update({
    where: { id },
    data: {
      name: stringValue(formData, "name"),
      description: optionalStringValue(formData, "description"),
      durationMinutes: intValue(formData, "durationMinutes"),
      bufferMinutes: intValue(formData, "bufferMinutes"),
      priceFromCents: Math.round(Number(stringValue(formData, "priceFromPln")) * 100),
      bookableOnline: formData.get("bookableOnline") === "on",
      requiresConsultation: formData.get("requiresConsultation") === "on",
      consultationMessage: optionalStringValue(formData, "consultationMessage"),
      displayOrder: intValue(formData, "displayOrder"),
      isActive: formData.get("isActive") === "on",
    },
  });

  revalidatePath("/admin/services");
}

export async function createWorkingHourAction(formData: FormData) {
  await requireAdmin();
  const prisma = getPrisma();
  const data = {
    weekday: intValue(formData, "weekday"),
    startMinutes: timeInputToMinutes(stringValue(formData, "startTime")),
    endMinutes: timeInputToMinutes(stringValue(formData, "endTime")),
    isActive: formData.get("isActive") === "on",
  };

  if (data.startMinutes >= data.endMinutes) {
    redirect("/admin/schedule?error=invalid");
  }

  try {
    await assertWorkingHourDoesNotOverlap(prisma, data);
    await prisma.workingHour.create({ data });
  } catch {
    redirect("/admin/schedule?error=overlap");
  }

  revalidatePath("/admin/schedule");
}

export async function updateWorkingHourAction(formData: FormData) {
  await requireAdmin();
  const prisma = getPrisma();
  const id = stringValue(formData, "id");
  const data = {
    weekday: intValue(formData, "weekday"),
    startMinutes: timeInputToMinutes(stringValue(formData, "startTime")),
    endMinutes: timeInputToMinutes(stringValue(formData, "endTime")),
    isActive: formData.get("isActive") === "on",
  };

  if (data.startMinutes >= data.endMinutes) {
    redirect("/admin/schedule?error=invalid");
  }

  try {
    await assertWorkingHourDoesNotOverlap(prisma, data, id);
    await prisma.workingHour.update({
      where: { id },
      data,
    });
  } catch {
    redirect("/admin/schedule?error=overlap");
  }

  revalidatePath("/admin/schedule");
}

export async function deleteWorkingHourAction(formData: FormData) {
  await requireAdmin();

  await getPrisma().workingHour.delete({
    where: {
      id: stringValue(formData, "id"),
    },
  });

  revalidatePath("/admin/schedule");
}

export async function createBlockedTimeAction(formData: FormData) {
  await requireAdmin();

  const date = stringValue(formData, "date");
  const isFullDay = formData.get("isFullDay") === "on";
  const startsAt = localDateAndTimeInputToUtcDate(date, isFullDay ? "00:00" : stringValue(formData, "startTime"));
  const endsAt = localDateAndTimeInputToUtcDate(date, isFullDay ? "23:59" : stringValue(formData, "endTime"));

  if (startsAt >= endsAt) {
    redirect("/admin/blocked?error=invalid");
  }

  await getPrisma().blockedTime.create({
    data: {
      startsAt,
      endsAt,
      reason: optionalStringValue(formData, "reason"),
    },
  });

  revalidatePath("/admin/blocked");
}

export async function updateBlockedTimeAction(formData: FormData) {
  await requireAdmin();

  const date = stringValue(formData, "date");
  const isFullDay = formData.get("isFullDay") === "on";
  const startsAt = localDateAndTimeInputToUtcDate(date, isFullDay ? "00:00" : stringValue(formData, "startTime"));
  const endsAt = localDateAndTimeInputToUtcDate(date, isFullDay ? "23:59" : stringValue(formData, "endTime"));

  if (startsAt >= endsAt) {
    redirect("/admin/blocked?error=invalid");
  }

  await getPrisma().blockedTime.update({
    where: {
      id: stringValue(formData, "id"),
    },
    data: {
      startsAt,
      endsAt,
      reason: optionalStringValue(formData, "reason"),
    },
  });

  revalidatePath("/admin/blocked");
}

export async function deleteBlockedTimeAction(formData: FormData) {
  await requireAdmin();

  await getPrisma().blockedTime.delete({
    where: {
      id: stringValue(formData, "id"),
    },
  });

  revalidatePath("/admin/blocked");
}

export async function updateBookingStatusAction(formData: FormData) {
  await requireAdmin();

  const id = stringValue(formData, "id");
  const status = stringValue(formData, "status") as "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";

  await getPrisma().booking.update({
    where: { id },
    data: {
      status,
      cancelledAt: status === "CANCELLED" ? new Date() : null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

export async function createAdminBookingAction(formData: FormData) {
  await requireAdmin();

  const serviceId = stringValue(formData, "serviceId");
  const startsAt = localDateAndTimeInputToUtcDate(stringValue(formData, "date"), stringValue(formData, "time"));
  const { endsAt } = await assertAdminSlotAvailable(getPrisma(), serviceId, startsAt);

  await getPrisma().booking.create({
    data: {
      serviceId,
      clientName: stringValue(formData, "clientName"),
      clientPhone: stringValue(formData, "clientPhone"),
      clientEmail: cleanOptionalText(optionalStringValue(formData, "clientEmail")),
      clientMessage: cleanOptionalText(optionalStringValue(formData, "clientMessage")),
      inspirationImageUrl: cleanOptionalText(optionalStringValue(formData, "inspirationImageUrl")),
      currentHairImageUrl: cleanOptionalText(optionalStringValue(formData, "currentHairImageUrl")),
      adminNote: cleanOptionalText(optionalStringValue(formData, "adminNote")),
      colorFormulaNote: cleanOptionalText(optionalStringValue(formData, "colorFormulaNote")),
      startsAt,
      endsAt,
      status: "CONFIRMED",
      source: "ADMIN",
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

export async function getBlockedTimeOverlapWarning(startsAt: Date, endsAt: Date) {
  await requireAdmin();

  return getBlockedTimeBookingOverlapCount(getPrisma(), { startsAt, endsAt });
}

export async function updateBookingNotesAction(formData: FormData) {
  await requireAdmin();

  await getPrisma().booking.update({
    where: {
      id: stringValue(formData, "id"),
    },
    data: {
      adminNote: optionalStringValue(formData, "adminNote"),
      colorFormulaNote: optionalStringValue(formData, "colorFormulaNote"),
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}
