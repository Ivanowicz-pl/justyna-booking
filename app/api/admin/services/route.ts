import { cleanOptionalText, jsonError, requireAdminForApi, servicePayloadSchema } from "@/lib/admin";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminForApi();

  if (!auth.ok) {
    return auth.response;
  }

  const services = await getPrisma().service.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return Response.json({ services });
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

  const parsed = servicePayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  const service = await getPrisma().service.create({
    data: {
      name: parsed.data.name,
      description: cleanOptionalText(parsed.data.description),
      durationMinutes: parsed.data.durationMinutes,
      bufferMinutes: parsed.data.bufferMinutes,
      priceFromCents: parsed.data.priceFromCents,
      bookableOnline: parsed.data.bookableOnline,
      requiresConsultation: parsed.data.requiresConsultation,
      consultationMessage: cleanOptionalText(parsed.data.consultationMessage),
      displayOrder: parsed.data.displayOrder,
      isActive: parsed.data.isActive,
    },
  });

  return Response.json({ ok: true, service }, { status: 201 });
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

  const parsed = servicePayloadSchema.required({ id: true }).safeParse(payload);

  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Sprawdź poprawność danych.", 400, parsed.error.flatten().fieldErrors);
  }

  const service = await getPrisma().service.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      description: cleanOptionalText(parsed.data.description),
      durationMinutes: parsed.data.durationMinutes,
      bufferMinutes: parsed.data.bufferMinutes,
      priceFromCents: parsed.data.priceFromCents,
      bookableOnline: parsed.data.bookableOnline,
      requiresConsultation: parsed.data.requiresConsultation,
      consultationMessage: cleanOptionalText(parsed.data.consultationMessage),
      displayOrder: parsed.data.displayOrder,
      isActive: parsed.data.isActive,
    },
  });

  return Response.json({ ok: true, service });
}
