import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prisma = getPrisma();
    const services = await prisma.service.findMany({
      where: {
        isActive: true,
      },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        description: true,
        durationMinutes: true,
        priceFromCents: true,
        bookableOnline: true,
        requiresConsultation: true,
        consultationMessage: true,
      },
    });

    return Response.json({ services });
  } catch {
    return Response.json(
      {
        error: {
          code: "SERVER_ERROR",
          message: "Nie udało się pobrać usług. Spróbuj ponownie.",
        },
      },
      { status: 500 },
    );
  }
}
