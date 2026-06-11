import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center bg-[#faf7f4] px-5 py-10 text-stone-950">
      <section className="mx-auto w-full max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.22em] text-rose-700">Offline</p>
        <h1 className="mt-3 text-3xl font-semibold">Brak połączenia</h1>
        <p className="mt-4 text-sm leading-6 text-stone-600">
          Jesteś offline. Rezerwacja wymaga połączenia z internetem.
        </p>
        <Link
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-stone-950 px-5 text-sm font-medium text-white"
          href="/booking"
        >
          Wróć do rezerwacji
        </Link>
      </section>
    </main>
  );
}
