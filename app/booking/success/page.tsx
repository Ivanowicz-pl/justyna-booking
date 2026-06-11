import Link from "next/link";

export default async function BookingSuccessPage(props: {
  searchParams: Promise<{
    bookingId?: string;
    service?: string;
    date?: string;
    time?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const hasVisitDetails = Boolean(searchParams.service || searchParams.date || searchParams.time);

  return (
    <main className="studio-page flex items-center px-4 py-10">
      <section className="studio-card mx-auto w-full max-w-md p-7 text-center">
        <p className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#d8c5aa] bg-[#f5eadc] text-2xl text-[#7a5a3a]">
          ✓
        </p>
        <h1 className="studio-heading mt-5 text-2xl">Termin został zarezerwowany</h1>
        <p className="studio-copy mt-3 text-sm">
          Twoja wizyta została zapisana. Jeśli Justyna będzie potrzebowała doprecyzować szczegóły koloryzacji,
          skontaktuje się z Tobą.
        </p>
        {hasVisitDetails ? (
          <dl className="mt-5 divide-y divide-[#eaded0] rounded-2xl border border-[#eaded0] bg-[#fffaf3]/70 text-left text-sm">
            {searchParams.service ? (
              <div className="flex justify-between gap-4 p-3">
                <dt className="text-[#8b7b70]">Usługa</dt>
                <dd className="text-right font-semibold text-[#332b27]">{searchParams.service}</dd>
              </div>
            ) : null}
            {searchParams.date ? (
              <div className="flex justify-between gap-4 p-3">
                <dt className="text-[#8b7b70]">Data</dt>
                <dd className="text-right font-semibold text-[#332b27]">{searchParams.date}</dd>
              </div>
            ) : null}
            {searchParams.time ? (
              <div className="flex justify-between gap-4 p-3">
                <dt className="text-[#8b7b70]">Godzina</dt>
                <dd className="text-right font-semibold text-[#332b27]">{searchParams.time}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {searchParams.bookingId ? (
          <p className="mt-4 rounded-full bg-[#f5eadc] px-3 py-2 text-xs text-[#7a5a3a]">
            Numer rezerwacji: {searchParams.bookingId}
          </p>
        ) : null}
        <Link className="studio-button-primary mt-6 w-full" href="/">
          Wróć na stronę główną
        </Link>
      </section>
    </main>
  );
}
