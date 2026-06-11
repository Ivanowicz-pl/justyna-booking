import { getPrisma } from "@/lib/db";

import { createServiceAction, updateServiceAction } from "../../actions";

function pricePln(priceFromCents: number) {
  return (priceFromCents / 100).toFixed(2);
}

export default async function AdminServicesPage() {
  const services = await getPrisma().service.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return (
    <section className="space-y-8">
      <div>
        <p className="studio-eyebrow">Oferta</p>
        <h1 className="studio-heading mt-2 text-3xl">Usługi koloryzacji</h1>
        <p className="studio-copy mt-2 text-sm">
          Zarządzaj usługami, ceną od, buforem technologicznym i konsultacjami.
        </p>
      </div>

      <form action={createServiceAction} className="studio-card grid gap-3 p-5 md:grid-cols-6">
        <h2 className="font-semibold text-[#332b27] md:col-span-6">Nowa usługa</h2>
        <input className="studio-input text-sm md:col-span-2" name="name" placeholder="Nazwa" required />
        <input className="studio-input text-sm" name="durationMinutes" placeholder="Czas usługi min" type="number" required />
        <input className="studio-input text-sm" name="bufferMinutes" placeholder="Bufor min" type="number" defaultValue="0" required />
        <input className="studio-input text-sm" name="priceFromPln" placeholder="Cena od PLN" type="number" step="0.01" required />
        <input className="studio-input text-sm" name="displayOrder" placeholder="Kolejność" type="number" defaultValue="0" required />
        <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
          <input defaultChecked name="isActive" type="checkbox" /> Aktywna
        </label>
        <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
          <input defaultChecked name="bookableOnline" type="checkbox" /> Online
        </label>
        <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
          <input name="requiresConsultation" type="checkbox" /> Konsultacja
        </label>
        <textarea className="studio-textarea min-h-20 text-sm md:col-span-6" name="description" placeholder="Opis" />
        <textarea className="studio-textarea min-h-20 text-sm md:col-span-6" name="consultationMessage" placeholder="Komunikat konsultacji opcjonalnie" />
        <button className="studio-button-primary md:w-fit" type="submit">
          Dodaj usługę
        </button>
      </form>

      <div className="grid gap-3">
        {services.length === 0 ? (
          <div className="studio-empty">
            <p className="font-semibold text-[#332b27]">Brak usług.</p>
            <p className="mt-1">Dodaj pierwszą usługę, aby była dostępna w rezerwacji.</p>
          </div>
        ) : null}
        {services.map((service) => (
          <form action={updateServiceAction} className="studio-card grid gap-3 p-5 md:grid-cols-6" key={service.id}>
            <input name="id" type="hidden" value={service.id} />
            <input className="studio-input text-sm md:col-span-2" name="name" defaultValue={service.name} required />
            <input className="studio-input text-sm" name="durationMinutes" defaultValue={service.durationMinutes} type="number" required />
            <input className="studio-input text-sm" name="bufferMinutes" defaultValue={service.bufferMinutes} type="number" required />
            <input className="studio-input text-sm" name="priceFromPln" defaultValue={pricePln(service.priceFromCents)} type="number" step="0.01" required />
            <input className="studio-input text-sm" name="displayOrder" defaultValue={service.displayOrder} type="number" required />
            <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
              <input defaultChecked={service.isActive} name="isActive" type="checkbox" /> Aktywna
            </label>
            <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
              <input defaultChecked={service.bookableOnline} name="bookableOnline" type="checkbox" /> Online
            </label>
            <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
              <input defaultChecked={service.requiresConsultation} name="requiresConsultation" type="checkbox" /> Konsultacja
            </label>
            <textarea className="studio-textarea min-h-20 text-sm md:col-span-6" name="description" defaultValue={service.description ?? ""} />
            <textarea className="studio-textarea min-h-20 text-sm md:col-span-6" name="consultationMessage" defaultValue={service.consultationMessage ?? ""} />
            <button className="studio-button-secondary md:w-fit" type="submit">
              Zapisz
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}
