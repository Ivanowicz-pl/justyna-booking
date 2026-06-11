import BookingFlow from "./BookingFlow";

export default function BookingPage() {
  return (
    <main className="studio-page px-4 pb-6 pt-4 sm:pt-6">
      <section className="mx-auto max-w-3xl">
        <div className="studio-card mb-5 px-5 py-6 sm:px-7 sm:py-7">
          <p className="studio-eyebrow">Rezerwacja online</p>
          <h1 className="studio-heading mt-2 text-3xl sm:text-4xl">Umów wizytę u Justyny</h1>
          <p className="studio-copy mt-2 text-base">
            Koloryzacja, tonowanie i pielęgnacja włosów
          </p>
          <div className="mt-5 rounded-2xl border border-[#ead8d0] bg-[#fbf1ed] px-4 py-3 text-sm leading-6 text-[#6f625b]">
            Dodaj do ekranu głównego i umawiaj wizyty jednym kliknięciem.
          </div>
        </div>
        <BookingFlow />
      </section>
    </main>
  );
}
