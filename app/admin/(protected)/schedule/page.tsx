import { getPrisma } from "@/lib/db";
import { minutesToTimeInput } from "@/lib/dates";

import { createWorkingHourAction, deleteWorkingHourAction, updateWorkingHourAction } from "../../actions";

const weekdays = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];

function errorMessage(error?: string) {
  if (error === "invalid") {
    return "Godzina rozpoczęcia musi być wcześniejsza niż zakończenia.";
  }

  if (error === "overlap") {
    return "Ten przedział nakłada się na istniejące aktywne godziny pracy dla tego dnia.";
  }

  return "";
}

export default async function AdminSchedulePage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const message = errorMessage(searchParams.error);
  const workingHours = await getPrisma().workingHour.findMany({
    orderBy: [{ weekday: "asc" }, { startMinutes: "asc" }],
  });

  return (
    <section className="space-y-8">
      <div>
        <p className="studio-eyebrow">Grafik</p>
        <h1 className="studio-heading mt-2 text-3xl">Godziny pracy</h1>
        <p className="studio-copy mt-2 text-sm">Dodaj kilka przedziałów w jednym dniu, np. rano i po przerwie.</p>
      </div>

      {message ? (
        <p className="rounded-2xl border border-[#e7b8ad] bg-[#fff4f1] px-4 py-3 text-sm text-[#9b3f31]">{message}</p>
      ) : null}

      <form
        action={createWorkingHourAction}
        className="studio-card grid gap-3 p-5 md:grid-cols-5"
      >
        <h2 className="font-semibold text-[#332b27] md:col-span-5">Dodaj przedział</h2>
        <select className="studio-input text-sm" name="weekday">
          {weekdays.map((weekday, index) => (
            <option key={weekday} value={index}>
              {weekday}
            </option>
          ))}
        </select>
        <input className="studio-input text-sm" name="startTime" type="time" required />
        <input className="studio-input text-sm" name="endTime" type="time" required />
        <label className="flex h-11 items-center gap-2 text-sm text-[#6f625b]">
          <input defaultChecked name="isActive" type="checkbox" /> Aktywny
        </label>
        <button className="studio-button-primary" type="submit">
          Dodaj
        </button>
      </form>

      <div className="grid gap-4">
        {weekdays.map((weekday, index) => {
          const intervals = workingHours.filter((workingHour) => workingHour.weekday === index);

          return (
            <section className="studio-card p-5" key={weekday}>
              <h2 className="font-semibold text-[#332b27]">{weekday}</h2>
              {intervals.length === 0 ? (
                <p className="mt-2 text-sm text-[#8b7b70]">Brak przedziałów. Ten dzień jest zamknięty.</p>
              ) : (
                <div className="mt-3 grid gap-3">
                  {intervals.map((workingHour) => (
                    <form
                      action={updateWorkingHourAction}
                      className="grid gap-2 rounded-2xl border border-[#eaded0] bg-[#fffaf3]/80 p-3 md:grid-cols-[1fr_1fr_1fr_auto_auto]"
                      key={workingHour.id}
                    >
                      <input name="id" type="hidden" value={workingHour.id} />
                      <select className="studio-input h-10 text-sm" defaultValue={workingHour.weekday} name="weekday">
                        {weekdays.map((weekdayOption, weekdayIndex) => (
                          <option key={weekdayOption} value={weekdayIndex}>
                            {weekdayOption}
                          </option>
                        ))}
                      </select>
                      <input className="studio-input h-10 text-sm" defaultValue={minutesToTimeInput(workingHour.startMinutes)} name="startTime" type="time" required />
                      <input className="studio-input h-10 text-sm" defaultValue={minutesToTimeInput(workingHour.endMinutes)} name="endTime" type="time" required />
                      <label className="flex h-10 items-center gap-2 text-sm text-[#6f625b]">
                        <input defaultChecked={workingHour.isActive} name="isActive" type="checkbox" /> Aktywny
                      </label>
                      <div className="flex gap-2">
                        <button className="studio-button-secondary h-10 px-4" type="submit">
                          Zapisz
                        </button>
                        <button
                          className="h-10 rounded-full border border-[#e7b8ad] bg-[#fff4f1] px-4 text-sm font-semibold text-[#9b3f31]"
                          formAction={deleteWorkingHourAction}
                          type="submit"
                        >
                          Usuń
                        </button>
                      </div>
                    </form>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
