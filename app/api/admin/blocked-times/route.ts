import {
  blockedTimePayloadSchema,
  cleanOptionalText,
  getBlockedTimeBookingOverlapCount,
  jsonError,
  requireAdminForApi,
} from "@/lib/admin";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  const prisma = getPrisma();
  const blockedTimes = await prisma.blockedTime.findMany({
    orderBy: { startsAt: "asc" },
  });
  const items = await Promise.all(
    blockedTimes.map(async (blockedTime) => ({
      ...blockedTime,
      overlappingBookingCount: await getBlockedTimeBookingOverlapCount(prisma, {
        startsAt: blockedTime.startsAt,
        endsAt: blockedTime.endsAt,
      }),
    })),
  );

  return Response.json({ blockedTimes: items });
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

  const parsed = blockedTimePayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  const prisma = getPrisma();
  const overlappingBookingCount = await getBlockedTimeBookingOverlapCount(prisma, { startsAt, endsAt });
  const blockedTime = await prisma.blockedTime.create({
    data: {
      startsAt,
      endsAt,
      reason: cleanOptionalText(parsed.data.reason),
    },
  });

  return Response.json({ ok: true, blockedTime, overlappingBookingCount }, { status: 201 });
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

  const parsed = blockedTimePayloadSchema.required({ id: true }).safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  const prisma = getPrisma();
  const overlappingBookingCount = await getBlockedTimeBookingOverlapCount(prisma, { startsAt, endsAt }, parsed.data.id);
  const blockedTime = await prisma.blockedTime.update({
    where: { id: parsed.data.id },
    data: {
      startsAt,
      endsAt,
      reason: cleanOptionalText(parsed.data.reason),
    },
  });

  return Response.json({ ok: true, blockedTime, overlappingBookingCount });
}

export async function DELETE(request: Request) {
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

  const parsed = blockedTimePayloadSchema.pick({ id: true }).required({ id: true }).safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Podaj identyfikator blokady.", 400, parsed.error.flatten().fieldErrors);
  }

  await getPrisma().blockedTime.delete({
    where: { id: parsed.data.id },
  });

  return Response.json({ ok: true });
}
