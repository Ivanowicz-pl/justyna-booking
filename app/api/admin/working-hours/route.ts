import {
  assertWorkingHourDoesNotOverlap,
  jsonError,
  requireAdminForApi,
  workingHourPayloadSchema,
} from "@/lib/admin";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  const workingHours = await getPrisma().workingHour.findMany({
    orderBy: [{ weekday: "asc" }, { startMinutes: "asc" }],
  });

  return Response.json({ workingHours });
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

  const parsed = workingHourPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  try {
    const prisma = getPrisma();
    await assertWorkingHourDoesNotOverlap(prisma, parsed.data);
    const workingHour = await prisma.workingHour.create({
      data: {
        weekday: parsed.data.weekday,
        startMinutes: parsed.data.startMinutes,
        endMinutes: parsed.data.endMinutes,
        isActive: parsed.data.isActive,
      },
    });

    return Response.json({ ok: true, workingHour }, { status: 201 });
  } catch (error) {
    return jsonError("OVERLAP", error instanceof Error ? error.message : "Nie udało się zapisać godzin.", 409);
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

  const parsed = workingHourPayloadSchema.required({ id: true }).safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  try {
    const prisma = getPrisma();
    await assertWorkingHourDoesNotOverlap(prisma, parsed.data, parsed.data.id);
    const workingHour = await prisma.workingHour.update({
      where: { id: parsed.data.id },
      data: {
        weekday: parsed.data.weekday,
        startMinutes: parsed.data.startMinutes,
        endMinutes: parsed.data.endMinutes,
        isActive: parsed.data.isActive,
      },
    });

    return Response.json({ ok: true, workingHour });
  } catch (error) {
    return jsonError("OVERLAP", error instanceof Error ? error.message : "Nie udało się zapisać godzin.", 409);
  }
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

  const parsed = workingHourPayloadSchema.pick({ id: true }).required({ id: true }).safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Podaj identyfikator przedziału.", 400, parsed.error.flatten().fieldErrors);
  }

  await getPrisma().workingHour.delete({
    where: { id: parsed.data.id },
  });

  return Response.json({ ok: true });
}
