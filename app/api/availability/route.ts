import { getAvailableSlots } from "@/lib/availability";
import { availabilityRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = availabilityRequestSchema.safeParse({
    serviceId: url.searchParams.get("serviceId"),
    date: url.searchParams.get("date"),
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Sprawdź poprawność danych.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 },
    );
  }

  try {
    const slots = await getAvailableSlots(parsed.data.serviceId, parsed.data.date);

    return Response.json({
      slots: slots.map((slot) => ({
        startsAt: slot.startsAt.toISOString(),
        endsAt: slot.endsAt.toISOString(),
        label: slot.label,
      })),
    });
  } catch {
    return Response.json(
      {
        error: {
          code: "SERVER_ERROR",
          message: "Nie udało się pobrać dostępnych terminów. Spróbuj ponownie.",
        },
      },
      { status: 500 },
    );
  }
}
