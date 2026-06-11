import Link from "next/link";

import { businessDateToUtcRange } from "@/lib/dates";
import { getPrisma } from "@/lib/db";

import { updateBookingStatusAction } from "../actions";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "Oczekuje",
    CONFIRMED: "Potwierdzona",
    CANCELLED: "Anulowana",
    COMPLETED: "Zakończona",
    NO_SHOW: "Nieobecność",
  };

  return labels[status] ?? status;
}

function todayInWarsaw() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function DashboardBookingCard({
  booking,
}: {
  booking: {
    id: string;
    clientName: string;
    clientPhone: string;
    startsAt: Date;
    status: string;
    service: { name: string };
  };
}) {
  return (
    <article className="studio-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold text-[#332b27]">{booking.clientName}</p>
          <p className="text-sm text-[#6f625b]">{booking.service.name}</p>
          <p className="text-sm text-[#6f625b]">{formatDateTime(booking.startsAt)}</p>
          <p className="text-sm text-[#8b7b70]">{booking.clientPhone}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="studio-badge">{statusLabel(booking.status)}</span>
          <form action={updateBookingStatusAction}>
            <input name="id" type="hidden" value={booking.id} />
            <input name="status" type="hidden" value="COMPLETED" />
            <button className="h-10 rounded-full border border-[#d8c5aa] bg-[#fffdf8] px-3 text-sm font-semibold text-[#5a4538]">Zakończ</button>
          </form>
          <form action={updateBookingStatusAction}>
            <input name="id" type="hidden" value={booking.id} />
            <input name="status" type="hidden" value="NO_SHOW" />
            <button className="h-10 rounded-full border border-[#d8c5aa] bg-[#fffdf8] px-3 text-sm font-semibold text-[#5a4538]">No-show</button>
          </form>
          <form action={updateBookingStatusAction}>
            <input name="id" type="hidden" value={booking.id} />
            <input name="status" type="hidden" value="CANCELLED" />
            <button className="h-10 rounded-full border border-[#e7b8ad] bg-[#fff4f1] px-3 text-sm font-semibold text-[#9b3f31]">Anuluj</button>
          </form>
        </div>
      </div>
    </article>
  );
}

export default async function AdminDashboardPage() {
  const prisma = getPrisma();
  const todayRange = businessDateToUtcRange(todayInWarsaw());
  const nextSevenDaysEnd = new Date(todayRange.startsAt.getTime() + 8 * 24 * 60 * 60 * 1000);
  const [todayBookings, nextBookings] = await Promise.all([
    prisma.booking.findMany({
      where: {
        startsAt: {
          gte: todayRange.startsAt,
          lt: todayRange.endsAt,
        },
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      orderBy: {
        startsAt: "asc",
      },
      include: {
        service: true,
      },
    }),
    prisma.booking.findMany({
      where: {
        startsAt: {
          gte: todayRange.endsAt,
          lt: nextSevenDaysEnd,
        },
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      orderBy: {
        startsAt: "asc",
      },
      take: 20,
      include: {
        service: true,
      },
    }),
  ]);
  const quickLinks = [
    { href: "/admin/bookings", label: "Rezerwacje" },
    { href: "/admin/services", label: "Usługi" },
    { href: "/admin/schedule", label: "Godziny pracy" },
    { href: "/admin/blocked", label: "Blokady / urlopy" },
  ];

  return (
    <section className="space-y-8">
      <div>
        <p className="studio-eyebrow">Studio</p>
        <h1 className="studio-heading mt-2 text-3xl">Pulpit</h1>
        <p className="studio-copy mt-2 text-sm">Dzisiejsze wizyty, najbliższy tydzień i szybkie skróty.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link
            className="studio-card p-5 text-sm font-semibold text-[#332b27] hover:border-[#b8965e]"
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#332b27]">Dzisiaj</h2>
          {todayBookings.length === 0 ? (
            <div className="studio-empty">
              <p className="font-semibold text-[#332b27]">Brak wizyt na dziś.</p>
              <p className="mt-1">Jeśli pojawi się rezerwacja na dzisiaj, zobaczysz ją tutaj.</p>
            </div>
          ) : (
            todayBookings.map((booking) => <DashboardBookingCard booking={booking} key={booking.id} />)
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#332b27]">Najbliższe 7 dni</h2>
          {nextBookings.length === 0 ? (
            <div className="studio-empty">
              <p className="font-semibold text-[#332b27]">Brak nadchodzących rezerwacji.</p>
              <p className="mt-1">Kiedy pojawi się nowa wizyta, zobaczysz ją tutaj.</p>
            </div>
          ) : (
            nextBookings.map((booking) => <DashboardBookingCard booking={booking} key={booking.id} />)
          )}
        </div>
      </div>
    </section>
  );
}
