import { createPublicBooking } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Nieprawidłowy format danych.",
      },
      { status: 400 },
    );
  }

  const result = await createPublicBooking(payload);

  if (result.ok) {
    return Response.json(result, { status: 201 });
  }

  const status =
    result.code === "VALIDATION_ERROR"
      ? 400
      : result.code === "SERVICE_NOT_FOUND"
        ? 404
        : result.code === "SLOT_UNAVAILABLE"
          ? 409
          : 500;

  return Response.json(result, { status });
}
