import { getBlockedTimeBookingOverlapCount } from "@/lib/admin";
import { getPrisma } from "@/lib/db";

import { createBlockedTimeAction, deleteBlockedTimeAction, updateBlockedTimeAction } from "../../actions";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDateInput(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}

function formatTimeInput(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function errorMessage(error?: string) {
  if (error === "invalid") {
    return "Początek blokady musi być wcześniejszy niż koniec.";
  }

  return "";
}

export default async function AdminBlockedPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const message = errorMessage(searchParams.error);
  const prisma = getPrisma();
  const blockedTimes = await prisma.blockedTime.findMany({
    orderBy: {
      startsAt: "asc",
    },
  });
  const overlapCounts = new Map(
    await Promise.all(
      blockedTimes.map(async (blockedTime) => [
        blockedTime.id,
        await getBlockedTimeBookingOverlapCount(prisma, {
          startsAt: blockedTime.startsAt,
          endsAt: blockedTime.endsAt,
        }),
      ] as const),
    ),
  );

  return (
    <section className="space-y-8">
      <div>
        <p className="studio-eyebrow">Dostępność</p>
        <h1 className="studio-heading mt-2 text-3xl">Blokady / urlopy</h1>
        <p className="studio-copy mt-2 text-sm">Dodaj przerwę, urlop lub prywatną blokadę czasu.</p>
      </div>

      {message ? (
        <p className="rounded-2xl border border-[#e7b8ad] bg-[#fff4f1] px-4 py-3 text-sm text-[#9b3f31]">{message}</p>
      ) : null}

      <form
        action={createBlockedTimeAction}
        className="studio-card grid gap-3 p-5 md:grid-cols-5"
      >
        <h2 className="font-semibold text-[#332b27] md:col-span-5">Nowa blokada</h2>
        <input className="studio-input text-sm" name="date" type="date" required />
        <input className="studio-input text-sm" defaultValue="00:00" name="startTime" type="time" required />
        <input className="studio-input text-sm" defaultValue="23:59" name="endTime" type="time" required />
        <input className="studio-input text-sm" name="reason" placeholder="Powód opcjonalnie" />
        <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
          <input name="isFullDay" type="checkbox" /> Cały dzień
        </label>
        <button className="studio-button-primary md:w-fit" type="submit">
          Dodaj
        </button>
      </form>

      <div className="grid gap-3">
        {blockedTimes.length === 0 ? (
          <div className="studio-empty">
            <p className="font-semibold text-[#332b27]">Brak zablokowanych terminów.</p>
            <p className="mt-1">Dodane blokady będą usuwać godziny z publicznej dostępności.</p>
          </div>
        ) : (
          blockedTimes.map((blockedTime) => {
            const overlapCount = overlapCounts.get(blockedTime.id) ?? 0;

            return (
              <article className="studio-card p-5" key={blockedTime.id}>
                <div className="mb-3">
                  <p className="font-semibold text-[#332b27]">
                    {formatDateTime(blockedTime.startsAt)} - {formatDateTime(blockedTime.endsAt)}
                  </p>
                  {blockedTime.reason ? <p className="text-sm text-[#6f625b]">{blockedTime.reason}</p> : null}
                  {overlapCount > 0 ? (
                    <p className="mt-2 rounded-2xl border border-[#d8c5aa] bg-[#fff7e7] px-3 py-2 text-sm text-[#7a5a3a]">
                      Uwaga: ta blokada nakłada się na {overlapCount} istniejące rezerwacje. Rezerwacje nie zostaną anulowane automatycznie.
                    </p>
                  ) : null}
                </div>
                <form action={updateBlockedTimeAction} className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                  <input name="id" type="hidden" value={blockedTime.id} />
                  <input className="studio-input h-10 text-sm" defaultValue={formatDateInput(blockedTime.startsAt)} name="date" type="date" required />
                  <input className="studio-input h-10 text-sm" defaultValue={formatTimeInput(blockedTime.startsAt)} name="startTime" type="time" required />
                  <input className="studio-input h-10 text-sm" defaultValue={formatTimeInput(blockedTime.endsAt)} name="endTime" type="time" required />
                  <input className="studio-input h-10 text-sm" defaultValue={blockedTime.reason ?? ""} name="reason" placeholder="Powód" />
                  <label className="flex h-10 items-center gap-2 text-sm text-[#6f625b]">
                    <input name="isFullDay" type="checkbox" /> Cały dzień
                  </label>
                  <div className="flex gap-2 md:col-span-5">
                    <button className="studio-button-secondary h-10 px-4" type="submit">
                      Zapisz
                    </button>
                    <button
                      className="h-10 rounded-full border border-[#e7b8ad] bg-[#fff4f1] px-4 text-sm font-semibold text-[#9b3f31]"
                      formAction={deleteBlockedTimeAction}
                      type="submit"
                    >
                      Usuń
                    </button>
                  </div>
                </form>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
