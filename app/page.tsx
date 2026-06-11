import ContactSection from "@/components/public/ContactSection";
import GalleryPreview from "@/components/public/GalleryPreview";
import HeroSection from "@/components/public/HeroSection";
import PublicFooter from "@/components/public/PublicFooter";
import PublicHeader from "@/components/public/PublicHeader";
import ServiceCard from "@/components/public/ServiceCard";
import type { PublicService } from "@/components/public/types";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function getFeaturedServices(): Promise<PublicService[]> {
  try {
    return await getPrisma().service.findMany({
      where: {
        isActive: true,
      },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      take: 4,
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

export default async function Home() {
  const services = await getFeaturedServices();

  return (
    <main className="studio-page">
      <PublicHeader />
      <HeroSection />

      <section className="border-y border-[#eaded0] bg-[#fffdf8]/80">
        <div className="studio-shell py-14">
          <div className="max-w-3xl">
            <p className="studio-eyebrow">O Justynie</p>
            <h2 className="studio-heading mt-2 text-3xl">Kolor z planem i spokojnym podejściem</h2>
            <p className="studio-copy mt-4 text-sm sm:text-base">
              Justyna specjalizuje się w koloryzacji włosów: od odświeżenia odcienia, przez tonowanie, po bardziej
              złożone metamorfozy. W pracy stawia na rozmowę, ocenę kondycji włosów i dobranie usługi do realnego
              efektu, który można uzyskać bez pośpiechu.
            </p>
          </div>
        </div>
      </section>

      <section className="studio-shell py-16" id="uslugi">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="studio-eyebrow">Usługi</p>
            <h2 className="studio-heading mt-2 text-3xl">Najczęściej wybierane wizyty</h2>
          </div>
          <a className="text-sm font-semibold text-[#7a5a3a] underline underline-offset-4" href="/services">
            Zobacz pełną listę
          </a>
        </div>
        {services.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard compact key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="studio-empty">
            Lista usług jest chwilowo niedostępna. Spróbuj ponownie za moment albo przejdź do rezerwacji.
          </div>
        )}
      </section>

      <GalleryPreview />

      <section className="border-y border-[#eaded0] bg-[#fffdf8]/80">
        <div className="studio-shell grid gap-3 py-14 md:grid-cols-3">
          {[
            ["Szybka rezerwacja", "Wybierasz usługę, dzień i godzinę bez zakładania konta."],
            ["Widoczne wolne terminy", "Dostępność wynika z godzin pracy, blokad i zapisanych wizyt."],
            ["Konsultacja przy złożonym kolorze", "Przy większej zmianie Justyna może doprecyzować plan przed wizytą."],
          ].map(([title, text]) => (
            <article className="studio-card-muted p-5" key={title}>
              <h3 className="font-semibold text-[#332b27]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#6f625b]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <ContactSection />
      <PublicFooter />
    </main>
  );
}
