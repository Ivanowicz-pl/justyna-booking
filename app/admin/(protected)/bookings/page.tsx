import Link from "next/link";

import { getPrisma } from "@/lib/db";

import { createAdminBookingAction, updateBookingNotesAction, updateBookingStatusAction } from "../../actions";

const statusOptions = [
  { value: "ALL", label: "Wszystkie" },
  { value: "PENDING", label: "Oczekuje" },
  { value: "CONFIRMED", label: "Potwierdzone" },
  { value: "CANCELLED", label: "Anulowane" },
  { value: "COMPLETED", label: "Zakończone" },
  { value: "NO_SHOW", label: "No-show" },
];

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    dateStyle: "full",
  }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    timeStyle: "short",
  }).format(date);
}

function groupBookingsByDate<T extends { startsAt: Date }>(bookings: T[]) {
  const groups = new Map<string, T[]>();

  for (const booking of bookings) {
    const key = formatDate(booking.startsAt);
    groups.set(key, [...(groups.get(key) ?? []), booking]);
  }

  return Array.from(groups.entries());
}

export default async function AdminBookingsPage(props: {
  searchParams: Promise<{ status?: string }>;
}) {
  const searchParams = await props.searchParams;
  const selectedStatus = statusOptions.some((option) => option.value === searchParams.status)
    ? searchParams.status
    : "ALL";
  const prisma = getPrisma();
  const [bookings, services] = await Promise.all([
    prisma.booking.findMany({
      where: selectedStatus && selectedStatus !== "ALL" ? { status: selectedStatus as never } : undefined,
      orderBy: { startsAt: "desc" },
      take: 120,
      include: {
        service: true,
        emailLogs: {
          orderBy: {
            createdAt: "desc",
          },
          select: {
            type: true,
            status: true,
            errorMessage: true,
            createdAt: true,
          },
        },
      },
    }),
    prisma.service.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
  ]);
  const groupedBookings = groupBookingsByDate(bookings);

  return (
    <section className="space-y-8">
      <div>
        <p className="studio-eyebrow">Kalendarz</p>
        <h1 className="studio-heading mt-2 text-3xl">Rezerwacje</h1>
        <p className="studio-copy mt-2 text-sm">Lista wizyt pogrupowana po dacie oraz ręczne dodawanie rezerwacji.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <Link
            className={`rounded-full border px-4 py-2 text-sm ${
              selectedStatus === option.value
                ? "border-[#3a302b] bg-[#3a302b] text-[#fffaf3]"
                : "border-[#d8c5aa] bg-[#fffdf8] text-[#6f625b]"
            }`}
            href={option.value === "ALL" ? "/admin/bookings" : `/admin/bookings?status=${option.value}`}
            key={option.value}
          >
            {option.label}
          </Link>
        ))}
      </div>

      <form
        action={createAdminBookingAction}
        className="studio-card grid gap-3 p-5 md:grid-cols-3"
      >
        <h2 className="font-semibold text-[#332b27] md:col-span-3">Dodaj rezerwację ręcznie</h2>
        <select className="studio-input text-sm" name="serviceId" required>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
        <input className="studio-input text-sm" name="date" type="date" required />
        <input className="studio-input text-sm" name="time" type="time" required />
        <input className="studio-input text-sm" name="clientName" placeholder="Imię klientki" required />
        <input className="studio-input text-sm" name="clientPhone" placeholder="Telefon" required />
        <input className="studio-input text-sm" name="clientEmail" placeholder="Email opcjonalnie" type="email" />
        <input className="studio-input text-sm" name="currentHairImageUrl" placeholder="Link do obecnych włosów" type="url" />
        <input className="studio-input text-sm" name="inspirationImageUrl" placeholder="Link do inspiracji" type="url" />
        <textarea className="studio-textarea text-sm md:col-span-3" name="clientMessage" placeholder="Efekt, który klientka chce uzyskać" />
        <textarea className="studio-textarea text-sm md:col-span-3" name="adminNote" placeholder="Notatka administracyjna" />
        <textarea className="studio-textarea text-sm md:col-span-3" name="colorFormulaNote" placeholder="Formuła koloru / notatka techniczna" />
        <button className="studio-button-primary md:w-fit" type="submit">
          Dodaj
        </button>
      </form>

      <div className="space-y-5">
        {bookings.length === 0 ? (
          <div className="studio-empty">
            <p className="font-semibold text-[#332b27]">Brak rezerwacji.</p>
            <p className="mt-1">Zmień filtr albo dodaj pierwszą rezerwację ręcznie.</p>
          </div>
        ) : null}
        {groupedBookings.map(([dateLabel, dayBookings]) => (
          <section className="space-y-3" key={dateLabel}>
            <h2 className="studio-eyebrow">{dateLabel}</h2>
            {dayBookings.map((booking) => (
              <article className="studio-card p-5" key={booking.id}>
                <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#332b27]">{formatTime(booking.startsAt)}</p>
                      <span className="studio-badge">{booking.status}</span>
                      <span className="text-sm text-[#6f625b]">{booking.service.name}</span>
                    </div>
                    <p className="mt-2 font-semibold text-[#332b27]">{booking.clientName}</p>
                    <p className="text-sm text-[#8b7b70]">{booking.clientPhone}</p>
                    {booking.clientEmail ? <p className="text-sm text-[#8b7b70]">{booking.clientEmail}</p> : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <EmailIndicator
                        label="Powiadomienie Justyny"
                        status={
                          booking.emailLogs.find((log) => log.type === "ADMIN_BOOKING_NOTIFICATION")?.status ?? null
                        }
                      />
                      <EmailIndicator
                        label="Email klientki"
                        missingLabel="Brak emaila klientki"
                        status={
                          booking.clientEmail
                            ? (booking.emailLogs.find((log) => log.type === "CLIENT_BOOKING_CONFIRMATION")?.status ??
                              null)
                            : "MISSING"
                        }
                      />
                    </div>
                    {booking.clientMessage ? (
                      <p className="mt-3 rounded-2xl border border-[#eaded0] bg-[#fffaf3] p-3 text-sm leading-6 text-[#6f625b]">
                        {booking.clientMessage}
                      </p>
                    ) : null}
                    <div className="mt-3 grid gap-1 text-sm text-[#8b7b70]">
                      {booking.currentHairImageUrl ? (
                        <a className="underline underline-offset-4" href={booking.currentHairImageUrl} rel="noreferrer" target="_blank">
                          Zobacz zdjęcie obecnych włosów
                        </a>
                      ) : (
                        <span>Brak zdjęcia obecnych włosów</span>
                      )}
                      {booking.inspirationImageUrl ? (
                        <a className="underline underline-offset-4" href={booking.inspirationImageUrl} rel="noreferrer" target="_blank">
                          Zobacz inspirację
                        </a>
                      ) : (
                        <span>Brak zdjęcia inspiracji</span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-3 md:min-w-80">
                    <form action={updateBookingStatusAction} className="grid gap-2 sm:grid-cols-[1fr_auto]">
                      <input name="id" type="hidden" value={booking.id} />
                      <select className="studio-input h-10 text-sm" defaultValue={booking.status} name="status">
                        <option value="PENDING">Oczekuje</option>
                        <option value="CONFIRMED">Potwierdzona</option>
                        <option value="CANCELLED">Anulowana</option>
                        <option value="COMPLETED">Zakończona</option>
                        <option value="NO_SHOW">No-show</option>
                      </select>
                      <button className="studio-button-secondary h-10 px-4" type="submit">
                        Status
                      </button>
                    </form>
                    <form action={updateBookingNotesAction} className="grid gap-2">
                      <input name="id" type="hidden" value={booking.id} />
                      <textarea className="studio-textarea min-h-20 text-sm" name="adminNote" defaultValue={booking.adminNote ?? ""} placeholder="Notatka administracyjna" />
                      <textarea className="studio-textarea min-h-20 text-sm" name="colorFormulaNote" defaultValue={booking.colorFormulaNote ?? ""} placeholder="Formuła koloru / notatka techniczna" />
                      <button className="studio-button-secondary h-10 px-4" type="submit">
                        Zapisz notatki
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}

function EmailIndicator({
  label,
  missingLabel,
  status,
}: {
  label: string;
  missingLabel?: string;
  status: "SENT" | "FAILED" | "MISSING" | null;
}) {
  if (status === "SENT") {
    return (
      <span className="rounded-full border border-[#d8c5aa] bg-[#edf4ec] px-2.5 py-1 text-xs font-semibold text-[#55704c]">
        {label}: wysłano
      </span>
    );
  }

  if (status === "FAILED") {
    return (
      <span className="rounded-full border border-[#e7b8ad] bg-[#fff4f1] px-2.5 py-1 text-xs font-semibold text-[#9b3f31]">
        {label}: błąd
      </span>
    );
  }

  if (status === "MISSING") {
    return (
      <span className="rounded-full border border-[#eaded0] bg-[#f5eadc] px-2.5 py-1 text-xs font-semibold text-[#7a5a3a]">
        {missingLabel ?? "Brak emaila"}
      </span>
    );
  }

  return (
    <span className="rounded-full border border-[#eaded0] bg-[#fffaf3] px-2.5 py-1 text-xs font-semibold text-[#7a5a3a]">
      {label}: brak logu
    </span>
  );
}
