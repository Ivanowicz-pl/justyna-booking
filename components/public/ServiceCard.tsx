import Link from "next/link";

import type { PublicService } from "./types";

function formatPrice(priceCents: number) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}

export default function ServiceCard({ service, compact = false }: { service: PublicService; compact?: boolean }) {
  const needsConsultation = service.requiresConsultation || !service.bookableOnline;

  return (
    <article className="studio-card flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold leading-6 text-[#332b27]">{service.name}</h3>
        {service.requiresConsultation ? (
          <span className="studio-badge shrink-0">
            Konsultacja
          </span>
        ) : null}
      </div>
      {service.description ? (
        <p className="mt-3 text-sm leading-6 text-[#6f625b]">{service.description}</p>
      ) : (
        <p className="mt-3 text-sm leading-6 text-[#8b7b70]">Szczegóły usługi Justyna doprecyzuje przed wizytą.</p>
      )}
      {service.consultationMessage && !compact ? (
        <p className="mt-3 rounded-2xl border border-[#eaded0] bg-[#fbf1ed] px-3 py-2 text-sm leading-6 text-[#6f625b]">
          {service.consultationMessage}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2 text-sm text-[#6f625b]">
        <span className="studio-badge">Cena od {formatPrice(service.priceFromCents)}</span>
        <span className="studio-badge">{service.durationMinutes} min</span>
      </div>
      <div className="mt-5">
        <Link
          className={`inline-flex h-11 w-full items-center justify-center rounded-full px-4 text-sm font-semibold transition ${
            needsConsultation
              ? "border border-[#d8c5aa] bg-[#fffdf8] text-[#3a302b] hover:border-[#b8965e]"
              : "bg-[#3a302b] text-[#fffaf3] shadow-[0_12px_30px_rgba(58,48,43,0.14)] hover:bg-[#4a3a33]"
          }`}
          href={needsConsultation ? "/#kontakt" : "/booking"}
        >
          {needsConsultation ? "Skontaktuj się w sprawie konsultacji" : "Umów termin"}
        </Link>
      </div>
    </article>
  );
}
