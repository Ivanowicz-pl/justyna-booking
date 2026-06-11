import Link from "next/link";

export default function ContactSection() {
  return (
    <section className="studio-shell grid gap-6 py-16 md:grid-cols-[0.9fr_1.1fr]" id="kontakt">
      <div>
        <p className="studio-eyebrow">Kontakt</p>
        <h2 className="studio-heading mt-2 text-3xl">Masz pytanie o koloryzację?</h2>
        <p className="studio-copy mt-4 max-w-md text-sm">
          Przy większej zmianie koloru warto krótko opisać historię włosów, obecny odcień i efekt, do którego chcesz
          dojść. Justyna podpowie, czy wystarczy rezerwacja online, czy najpierw potrzebna jest konsultacja.
        </p>
      </div>
      <div className="studio-card p-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[#8b7b70]">Telefon</dt>
            <dd className="mt-1 font-semibold text-[#332b27]">+48 000 000 000</dd>
          </div>
          <div>
            <dt className="text-[#8b7b70]">Instagram</dt>
            <dd className="mt-1 font-semibold text-[#332b27]">@justyna.kolor</dd>
          </div>
          <div>
            <dt className="text-[#8b7b70]">Adres</dt>
            <dd className="mt-1 font-semibold text-[#332b27]">Adres salonu do uzupełnienia</dd>
          </div>
        </dl>
        <Link className="studio-button-primary mt-6 w-full" href="/booking">
          Umów wizytę
        </Link>
      </div>
    </section>
  );
}
