"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Service = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceFromCents: number;
  bookableOnline: boolean;
  requiresConsultation: boolean;
  consultationMessage: string | null;
};

type Slot = {
  startsAt: string;
  endsAt: string;
  label: string;
};

type BookingStep = "service" | "date" | "time" | "details" | "confirm";

const stepOrder: BookingStep[] = ["service", "date", "time", "details", "confirm"];
const stepLabels: Record<BookingStep, string> = {
  service: "Usługa",
  date: "Data",
  time: "Godzina",
  details: "Dane",
  confirm: "Podsumowanie",
};

const shortStepLabels: Record<BookingStep, string> = {
  service: "Usługa",
  date: "Data",
  time: "Godz.",
  details: "Dane",
  confirm: "Podsum.",
};

function getWarsawDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function formatPrice(priceCents: number) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
  }).format(priceCents / 100);
}

function formatSlotDate(iso: string) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    dateStyle: "long",
  }).format(new Date(iso));
}

function buildSuccessUrl(bookingId: string, serviceName: string, slot: Slot) {
  const params = new URLSearchParams({
    bookingId,
    service: serviceName,
    date: formatSlotDate(slot.startsAt),
    time: slot.label,
  });

  return `/booking/success?${params.toString()}`;
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-xs leading-5 text-[#8b7b70]">{children}</p>;
}

function isValidOptionalEmail(value: string) {
  return value.trim().length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidOptionalUrl(value: string) {
  if (value.trim().length === 0) {
    return true;
  }

  try {
    const url = new URL(value.trim());

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function LoadingRows() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div className="h-28 animate-pulse rounded-2xl border border-[#eaded0] bg-[#f5eadc]" key={item} />
      ))}
    </div>
  );
}

export default function BookingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<BookingStep>("service");
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedDate, setSelectedDate] = useState(getWarsawDateString());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientMessage, setClientMessage] = useState("");
  const [currentHairImageUrl, setCurrentHairImageUrl] = useState("");
  const [inspirationImageUrl, setInspirationImageUrl] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [attemptedDetails, setAttemptedDetails] = useState(false);

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? null,
    [selectedServiceId, services],
  );
  const selectedServiceCanBook = Boolean(selectedService?.bookableOnline && !selectedService.requiresConsultation);

  const nameError = attemptedDetails && clientName.trim().length < 2 ? "Podaj imię i nazwisko." : "";
  const phoneError = attemptedDetails && clientPhone.trim().length < 6 ? "Podaj numer telefonu." : "";
  const emailError = attemptedDetails && !isValidOptionalEmail(clientEmail) ? "Podaj poprawny adres email albo zostaw pole puste." : "";
  const currentHairUrlError =
    attemptedDetails && !isValidOptionalUrl(currentHairImageUrl)
      ? "Wklej poprawny link zaczynający się od http lub https albo zostaw pole puste."
      : "";
  const inspirationUrlError =
    attemptedDetails && !isValidOptionalUrl(inspirationImageUrl)
      ? "Wklej poprawny link zaczynający się od http lub https albo zostaw pole puste."
      : "";
  const consentError = attemptedDetails && !consentAccepted ? "Zgoda jest wymagana, aby zapisać rezerwację." : "";
  const detailsAreValid =
    clientName.trim().length > 1 &&
    clientPhone.trim().length > 5 &&
    isValidOptionalEmail(clientEmail) &&
    isValidOptionalUrl(currentHairImageUrl) &&
    isValidOptionalUrl(inspirationImageUrl) &&
    consentAccepted;

  useEffect(() => {
    let ignore = false;

    async function loadServices() {
      setIsLoadingServices(true);
      setError("");

      try {
        const response = await fetch("/api/services");
        const data = (await response.json()) as { services?: Service[] };

        if (!response.ok) {
          throw new Error();
        }

        if (!ignore) {
          setServices(data.services ?? []);
        }
      } catch {
        if (!ignore) {
          setError("Nie udało się pobrać usług. Odśwież stronę albo spróbuj ponownie za chwilę.");
        }
      } finally {
        if (!ignore) {
          setIsLoadingServices(false);
        }
      }
    }

    loadServices();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedServiceId || !selectedDate) {
      return;
    }

    let ignore = false;

    async function loadSlots() {
      setIsLoadingSlots(true);
      setSelectedSlot(null);
      setError("");

      try {
        const params = new URLSearchParams({
          serviceId: selectedServiceId,
          date: selectedDate,
        });
        const response = await fetch(`/api/availability?${params.toString()}`);
        const data = (await response.json()) as { slots?: Slot[] };

        if (!response.ok) {
          throw new Error();
        }

        if (!ignore) {
          setSlots(data.slots ?? []);
        }
      } catch {
        if (!ignore) {
          setError("Nie udało się pobrać dostępnych godzin. Sprawdź połączenie i spróbuj ponownie.");
          setSlots([]);
        }
      } finally {
        if (!ignore) {
          setIsLoadingSlots(false);
        }
      }
    }

    loadSlots();

    return () => {
      ignore = true;
    };
  }, [selectedDate, selectedServiceId]);

  function goToNextStep() {
    if (step === "service" && selectedService && selectedServiceCanBook) {
      setStep("date");
    } else if (step === "date") {
      setStep("time");
    } else if (step === "time" && selectedSlot) {
      setStep("details");
    } else if (step === "details") {
      setAttemptedDetails(true);
      if (detailsAreValid) {
        setStep("confirm");
      }
    }
  }

  async function submitBooking() {
    if (!selectedService || !selectedSlot) {
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: selectedService.id,
          startsAt: selectedSlot.startsAt,
          clientName,
          clientPhone,
          clientEmail,
          clientMessage,
          currentHairImageUrl,
          inspirationImageUrl,
          consentAccepted,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        bookingId?: string;
        code?: string;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.bookingId) {
        if (data.code === "SLOT_UNAVAILABLE") {
          setStep("time");
        } else if (data.code === "VALIDATION_ERROR") {
          setStep("details");
          setAttemptedDetails(true);
        }

        throw new Error(data.message ?? "Nie udało się zapisać rezerwacji.");
      }

      router.push(buildSuccessUrl(data.bookingId, selectedService.name, selectedSlot));
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Nie udało się zapisać rezerwacji. Spróbuj ponownie.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const canContinue =
    (step === "service" && selectedService && selectedServiceCanBook) ||
    step === "date" ||
    (step === "time" && selectedSlot) ||
    (step === "details" && detailsAreValid);
  const currentStepIndex = stepOrder.indexOf(step);

  return (
    <div className="space-y-5 pb-24">
      <div className="rounded-full border border-[#eaded0] bg-[#fffdf8]/85 p-1 shadow-[0_14px_34px_rgba(74,55,43,0.06)]">
        <ol className="grid min-w-0 grid-cols-5 gap-1 text-center text-[10px] text-[#8b7b70] sm:text-xs">
          {stepOrder.map((key, index) => (
            <li
              className={`min-w-0 rounded-full px-0.5 py-2 sm:px-1 ${
                key === step ? "bg-[#3a302b] text-[#fffaf3]" : index < currentStepIndex ? "bg-[#f5eadc] text-[#5a4538]" : ""
              }`}
              key={key}
            >
              <span className="sm:hidden">{shortStepLabels[key]}</span>
              <span className="hidden sm:inline">{stepLabels[key]}</span>
            </li>
          ))}
        </ol>
      </div>

      {error ? (
        <p className="rounded-2xl border border-[#e7b8ad] bg-[#fff4f1] px-4 py-3 text-sm leading-6 text-[#9b3f31]">{error}</p>
      ) : null}

      <section className="studio-card p-4 sm:p-6">
        {step === "service" ? (
          <div className="space-y-5">
            <div>
              <h2 className="studio-heading text-xl">Wybierz usługę</h2>
              <p className="mt-1 text-sm text-[#8b7b70]">Czas wizyty i cena pokażą się przy każdej usłudze.</p>
            </div>
            {isLoadingServices ? <LoadingRows /> : null}
            {!isLoadingServices && services.length === 0 ? (
              <div className="studio-empty">
                Brak aktywnych usług. Spróbuj ponownie później.
              </div>
            ) : null}
            <div className="grid gap-3">
              {services.map((service) => (
                <button
                  aria-disabled={!service.bookableOnline || service.requiresConsultation}
                  className={`min-h-32 rounded-2xl border p-4 text-left transition ${
                    selectedServiceId === service.id
                      ? "border-[#b8965e] bg-[#fffaf3] shadow-[0_16px_36px_rgba(184,150,94,0.16)]"
                      : service.bookableOnline && !service.requiresConsultation
                        ? "border-[#eaded0] bg-[#fffdf8] hover:border-[#b8965e]"
                        : "border-[#eaded0] bg-[#f7efe4] text-[#8b7b70]"
                  }`}
                  key={service.id}
                  onClick={() => {
                    if (service.bookableOnline && !service.requiresConsultation) {
                      setSelectedServiceId(service.id);
                    }
                  }}
                  type="button"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="block text-base font-semibold text-[#332b27]">{service.name}</span>
                    {service.requiresConsultation ? (
                      <span className="studio-badge shrink-0">
                        Wymaga konsultacji
                      </span>
                    ) : null}
                  </span>
                  {service.description ? (
                    <span className="mt-1 block text-sm leading-6 text-[#6f625b]">{service.description}</span>
                  ) : null}
                  <span className="mt-4 flex justify-between gap-4 text-sm text-[#6f625b]">
                    <span>{service.durationMinutes} min</span>
                    <span className="font-semibold text-[#7a5a3a]">Cena od {formatPrice(service.priceFromCents)}</span>
                  </span>
                  {!service.bookableOnline || service.requiresConsultation ? (
                    <span className="mt-4 block rounded-2xl border border-[#eaded0] bg-[#fffaf3] px-3 py-2 text-sm font-semibold text-[#6f625b]">
                      Skontaktuj się w sprawie konsultacji
                    </span>
                  ) : null}
                  {service.consultationMessage ? (
                    <span className="mt-2 block text-xs leading-5 text-[#8b7b70]">{service.consultationMessage}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === "date" ? (
          <div className="space-y-4">
            <div>
              <h2 className="studio-heading text-xl">Wybierz dzień</h2>
              <p className="mt-1 text-sm text-[#8b7b70]">Dostępne godziny sprawdzisz w kolejnym kroku.</p>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Data wizyty</span>
              <input
                className="studio-input"
                min={getWarsawDateString()}
                onChange={(event) => setSelectedDate(event.target.value)}
                type="date"
                value={selectedDate}
              />
            </label>
            {selectedService ? (
              <div className="rounded-2xl border border-[#eaded0] bg-[#fffaf3] p-4 text-sm text-[#6f625b]">
                Wybrana usługa: <span className="font-semibold text-[#332b27]">{selectedService.name}</span>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === "time" ? (
          <div className="space-y-4">
            <div>
              <h2 className="studio-heading text-xl">Wybierz godzinę</h2>
              <p className="mt-1 text-sm text-[#8b7b70]">
                {selectedService?.name} · {selectedDate}
              </p>
            </div>
            {isLoadingSlots ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div className="h-14 animate-pulse rounded-2xl bg-[#f5eadc]" key={index} />
                ))}
              </div>
            ) : null}
            {!isLoadingSlots && slots.length === 0 ? (
              <div className="studio-empty">
                Brak dostępnych godzin w tym dniu. Wybierz inną datę.
              </div>
            ) : null}
            {!isLoadingSlots && slots.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {slots.map((slot) => (
                  <button
                    className={`h-14 rounded-2xl border text-base font-semibold transition ${
                      selectedSlot?.startsAt === slot.startsAt
                        ? "border-[#3a302b] bg-[#3a302b] text-[#fffaf3] shadow-[0_14px_30px_rgba(58,48,43,0.16)]"
                        : "border-[#eaded0] bg-[#fffdf8] text-[#4b3d35] hover:border-[#b8965e]"
                    }`}
                    key={slot.startsAt}
                    onClick={() => setSelectedSlot(slot)}
                    type="button"
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {step === "details" ? (
          <div className="space-y-4">
            <div>
              <h2 className="studio-heading text-xl">Twoje dane</h2>
              <p className="mt-1 text-sm text-[#8b7b70]">
                Użyjemy ich wyłącznie do obsługi rezerwacji. Szczegóły znajdziesz w{" "}
                <a className="font-semibold text-[#7a5a3a] underline underline-offset-4" href="/privacy">
                  polityce prywatności
                </a>
                .
              </p>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Imię i nazwisko</span>
              <input
                className={`studio-input ${
                  nameError ? "border-[#e7b8ad] focus:border-[#b75b4f] focus:ring-[#e7b8ad]/30" : ""
                }`}
                onBlur={() => setAttemptedDetails(true)}
                onChange={(event) => setClientName(event.target.value)}
                required
                value={clientName}
              />
              {nameError ? <FieldHint>{nameError}</FieldHint> : null}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Telefon</span>
              <input
                className={`studio-input ${
                  phoneError ? "border-[#e7b8ad] focus:border-[#b75b4f] focus:ring-[#e7b8ad]/30" : ""
                }`}
                inputMode="tel"
                onBlur={() => setAttemptedDetails(true)}
                onChange={(event) => setClientPhone(event.target.value)}
                required
                type="tel"
                value={clientPhone}
              />
              {phoneError ? <FieldHint>{phoneError}</FieldHint> : null}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Email opcjonalnie</span>
              <input
                className={`studio-input ${
                  emailError ? "border-[#e7b8ad] focus:border-[#b75b4f] focus:ring-[#e7b8ad]/30" : ""
                }`}
                inputMode="email"
                onBlur={() => setAttemptedDetails(true)}
                onChange={(event) => setClientEmail(event.target.value)}
                type="email"
                value={clientEmail}
              />
              {emailError ? <FieldHint>{emailError}</FieldHint> : null}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Napisz krótko, jaki efekt chcesz uzyskać</span>
              <textarea
                className="studio-textarea"
                onChange={(event) => setClientMessage(event.target.value)}
                value={clientMessage}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Zdjęcie obecnych włosów opcjonalnie</span>
              <input
                className={`studio-input ${
                  currentHairUrlError ? "border-[#e7b8ad] focus:border-[#b75b4f] focus:ring-[#e7b8ad]/30" : ""
                }`}
                inputMode="url"
                onBlur={() => setAttemptedDetails(true)}
                onChange={(event) => setCurrentHairImageUrl(event.target.value)}
                placeholder="Wklej link do zdjęcia"
                type="url"
                value={currentHairImageUrl}
              />
              <FieldHint>{currentHairUrlError || "Na razie wklej link do zdjęcia. Bezpośredni upload dodamy później."}</FieldHint>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Inspiracja opcjonalnie</span>
              <input
                className={`studio-input ${
                  inspirationUrlError ? "border-[#e7b8ad] focus:border-[#b75b4f] focus:ring-[#e7b8ad]/30" : ""
                }`}
                inputMode="url"
                onBlur={() => setAttemptedDetails(true)}
                onChange={(event) => setInspirationImageUrl(event.target.value)}
                placeholder="Wklej link do inspiracji"
                type="url"
                value={inspirationImageUrl}
              />
              <FieldHint>{inspirationUrlError || "Może to być link do zdjęcia efektu, który Ci się podoba."}</FieldHint>
            </label>
            <label
              className={`flex gap-3 rounded-2xl border p-4 text-sm leading-5 ${
                consentError ? "border-[#e7b8ad] bg-[#fff4f1]" : "border-[#eaded0] bg-[#fffaf3]"
              }`}
            >
              <input
                checked={consentAccepted}
                className="mt-1"
                onChange={(event) => setConsentAccepted(event.target.checked)}
                type="checkbox"
              />
              <span>Wyrażam zgodę na kontakt telefoniczny w celu obsługi rezerwacji.</span>
            </label>
            {consentError ? <FieldHint>{consentError}</FieldHint> : null}
          </div>
        ) : null}

        {step === "confirm" && selectedService && selectedSlot ? (
          <div className="space-y-5">
            <div>
              <h2 className="studio-heading text-xl">Potwierdź rezerwację</h2>
              <p className="mt-1 text-sm text-[#8b7b70]">Sprawdź szczegóły przed zapisaniem terminu.</p>
            </div>
            <dl className="divide-y divide-[#eaded0] rounded-2xl border border-[#eaded0] bg-[#fffaf3]/70 text-sm">
              {[
                ["Usługa", selectedService.name],
                ["Termin", `${formatSlotDate(selectedSlot.startsAt)}, ${selectedSlot.label}`],
                ["Czas", `${selectedService.durationMinutes} min`],
                ["Cena", `od ${formatPrice(selectedService.priceFromCents)}`],
                ["Kontakt", clientPhone],
              ].map(([label, value]) => (
                <div className="flex justify-between gap-4 p-3" key={label}>
                  <dt className="text-[#8b7b70]">{label}</dt>
                  <dd className="text-right font-semibold text-[#332b27]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[#eaded0] bg-[#fbf6ee]/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur sm:sticky sm:bottom-3 sm:border-0 sm:bg-[#fbf6ee]/85 sm:p-1">
        <div className="mx-auto flex max-w-3xl gap-3 rounded-full sm:bg-transparent">
        {step !== "service" ? (
          <button
            className="studio-button-secondary flex-1"
            onClick={() => setStep(stepOrder[Math.max(0, currentStepIndex - 1)])}
            type="button"
          >
            Wstecz
          </button>
        ) : null}
        {step === "confirm" ? (
          <button
            className="studio-button-primary flex-1"
            disabled={isSubmitting}
            onClick={submitBooking}
            type="button"
          >
            {isSubmitting ? "Zapisywanie..." : "Potwierdź"}
          </button>
        ) : (
          <button
            className="studio-button-primary flex-1"
            disabled={!canContinue}
            onClick={goToNextStep}
            type="button"
          >
            Dalej
          </button>
        )}
        </div>
      </div>
    </div>
  );
}
