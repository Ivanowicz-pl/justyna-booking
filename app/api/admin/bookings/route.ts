import {
  adminBookingCreateSchema,
  adminBookingPatchSchema,
  assertAdminSlotAvailable,
  cleanOptionalText,
  jsonError,
  requireAdminForApi,
} from "@/lib/admin";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const prisma = getPrisma();
  const bookings = await prisma.booking.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { startsAt: "desc" },
    take: 200,
    include: {
      service: {
        select: {
          id: true,
          name: true,
          durationMinutes: true,
          bufferMinutes: true,
        },
      },
      emailLogs: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          type: true,
          status: true,
          errorMessage: true,
          createdAt: true,
        },
      },
    },
  });

  return Response.json({ bookings });
}

export async function POST(request: Request) {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError("VALIDATION_ERROR", "Nieprawidłowy format danych.", 400);
  }

  const parsed = adminBookingCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  try {
    const prisma = getPrisma();
    const booking = await prisma.$transaction(async (tx) => {
      const startsAt = new Date(parsed.data.startsAt);
      const { endsAt } = await assertAdminSlotAvailable(tx, parsed.data.serviceId, startsAt);

      return tx.booking.create({
        data: {
          serviceId: parsed.data.serviceId,
          clientName: parsed.data.clientName,
          clientPhone: parsed.data.clientPhone,
          clientEmail: cleanOptionalText(parsed.data.clientEmail),
          clientMessage: cleanOptionalText(parsed.data.clientMessage),
          currentHairImageUrl: cleanOptionalText(parsed.data.currentHairImageUrl),
          inspirationImageUrl: cleanOptionalText(parsed.data.inspirationImageUrl),
          adminNote: cleanOptionalText(parsed.data.adminNote),
          colorFormulaNote: cleanOptionalText(parsed.data.colorFormulaNote),
          startsAt,
          endsAt,
          status: "CONFIRMED",
          source: "ADMIN",
        },
      });
    });

    return Response.json({ ok: true, booking }, { status: 201 });
  } catch (error) {
    return jsonError(
      "SLOT_UNAVAILABLE",
      error instanceof Error ? error.message : "Nie udało się utworzyć rezerwacji.",
      409,
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError("VALIDATION_ERROR", "Nieprawidłowy format danych.", 400);
  }

  const parsed = adminBookingPatchSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  const booking = await getPrisma().booking.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      cancelledAt: parsed.data.status === "CANCELLED" ? new Date() : undefined,
      adminNote: parsed.data.adminNote === undefined ? undefined : cleanOptionalText(parsed.data.adminNote),
      colorFormulaNote:
        parsed.data.colorFormulaNote === undefined ? undefined : cleanOptionalText(parsed.data.colorFormulaNote),
    },
  });

  return Response.json({ ok: true, booking });
}
