import ContactSection from "@/components/public/ContactSection";
import PublicFooter from "@/components/public/PublicFooter";
import PublicHeader from "@/components/public/PublicHeader";
import ServiceCard from "@/components/public/ServiceCard";
import type { PublicService } from "@/components/public/types";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function getServices(): Promise<PublicService[]> {
  try {
    return await getPrisma().service.findMany({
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
  } catch {
    return [];
  }
}

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <main className="studio-page">
      <PublicHeader />
      <section className="studio-shell py-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="studio-eyebrow">Usługi</p>
          <h1 className="studio-heading mt-2 text-4xl sm:text-5xl">Koloryzacja i pielęgnacja włosów</h1>
          <p className="studio-copy mt-4 text-base">
            Wybierz usługę online albo skontaktuj się w sprawie konsultacji, jeśli planujesz większą zmianę koloru.
          </p>
        </div>

        {services.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="studio-empty mt-8">
            Lista usług jest chwilowo niedostępna. Spróbuj ponownie za moment albo skontaktuj się z Justyną w sprawie konsultacji.
          </div>
        )}
      </section>
      <ContactSection />
      <PublicFooter />
    </main>
  );
}
