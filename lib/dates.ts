export const BUSINESS_TIME_ZONE = "Europe/Warsaw";
export const BUSINESS_LOCALE = "pl-PL";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type DateParts = {
  year: number;
  month: number;
  day: number;
};

function parseDateString(date: string): DateParts {
  if (!DATE_PATTERN.test(date)) {
    throw new Error("Date must use YYYY-MM-DD format.");
  }

  const [year, month, day] = date.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    throw new Error("Invalid calendar date.");
  }

  return { year, month, day };
}

function getOffsetMs(date: Date, timeZone = BUSINESS_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(date);

  const timeZoneName = parts.find((part) => part.type === "timeZoneName")?.value;
  const match = timeZoneName?.match(/^GMT(?:([+-])(\d{1,2})(?::(\d{2}))?)?$/);

  if (!match?.[1]) {
    return 0;
  }

  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);

  return sign * (hours * 60 + minutes) * 60_000;
}

export function localDateAndMinutesToUtcDate(date: string, minutesAfterMidnight: number) {
  if (!Number.isInteger(minutesAfterMidnight) || minutesAfterMidnight < 0 || minutesAfterMidnight > 1440) {
    throw new Error("Minutes after midnight must be an integer from 0 to 1440.");
  }

  const { year, month, day } = parseDateString(date);
  const hours = Math.floor(minutesAfterMidnight / 60);
  const minutes = minutesAfterMidnight % 60;
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hours, minutes));
  const offsetMs = getOffsetMs(utcGuess);

  return new Date(utcGuess.getTime() - offsetMs);
}

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60_000);
}

export function getWeekdayForBusinessDate(date: string) {
  const { year, month, day } = parseDateString(date);

  return new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
}

export function formatBusinessTime(date: Date) {
  return new Intl.DateTimeFormat(BUSINESS_LOCALE, {
    timeZone: BUSINESS_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function businessDateToUtcRange(date: string) {
  return {
    startsAt: localDateAndMinutesToUtcDate(date, 0),
    endsAt: localDateAndMinutesToUtcDate(date, 1440),
  };
}

export function isValidBusinessDateString(date: string) {
  try {
    parseDateString(date);
    return true;
  } catch {
    return false;
  }
}

export function getBusinessDateString(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not format business date.");
  }

  return `${year}-${month}-${day}`;
}

export function minutesToTimeInput(minutesAfterMidnight: number) {
  const hours = Math.floor(minutesAfterMidnight / 60);
  const minutes = minutesAfterMidnight % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

export function timeInputToMinutes(value: string) {
  const match = value.match(/^(\d{2}):(\d{2})$/);

  if (!match) {
    throw new Error("Time must use HH:mm format.");
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error("Invalid time.");
  }

  return hours * 60 + minutes;
}

export function localDateAndTimeInputToUtcDate(date: string, time: string) {
  return localDateAndMinutesToUtcDate(date, timeInputToMinutes(time));
}
