import { Resend } from "resend";

import { formatBusinessTime } from "./dates";
import { getPrisma } from "./db";

type BookingEmailInput = {
  bookingId: string;
  serviceName: string;
  startsAt: Date;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  clientMessage: string | null;
  currentHairImageUrl: string | null;
  inspirationImageUrl: string | null;
};

type EmailLogInput = {
  bookingId: string;
  recipient: string;
  subject: string;
  type: "ADMIN_BOOKING_NOTIFICATION" | "CLIENT_BOOKING_CONFIRMATION";
  send: () => Promise<{ id?: string | null }>;
};

let resendClient: Resend | null = null;

function getResend() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error("RESEND_API_KEY is missing.");
    }

    resendClient = new Resend(apiKey);
  }

  return resendClient;
}

function getFromEmail() {
  return process.env.FROM_EMAIL ?? "Justyna <onboarding@resend.dev>";
}

function getAdminEmail() {
  return process.env.ADMIN_EMAIL;
}

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function formatBusinessDate(date: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    dateStyle: "long",
  }).format(date);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function optionalRow(label: string, value: string | null) {
  if (!value) {
    return "";
  }

  const safeValue = value.startsWith("http")
    ? `<a href="${escapeHtml(value)}">${escapeHtml(value)}</a>`
    : escapeHtml(value);

  return `<p><strong>${escapeHtml(label)}:</strong> ${safeValue}</p>`;
}

async function createEmailLog({ bookingId, recipient, subject, type, send }: EmailLogInput) {
  try {
    const result = await send();

    await getPrisma().emailLog.create({
      data: {
        bookingId,
        recipient,
        subject,
        type,
        resendId: result.id ?? null,
        status: "SENT",
      },
    });
  } catch (error) {
    await getPrisma().emailLog.create({
      data: {
        bookingId,
        recipient,
        subject,
        type,
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Unknown email error.",
      },
    });
  }
}

function adminEmailHtml(input: BookingEmailInput) {
  const adminUrl = `${getSiteUrl()}/admin/bookings`;

  return `
    <h1>Nowa rezerwacja</h1>
    <p><strong>Usługa:</strong> ${escapeHtml(input.serviceName)}</p>
    <p><strong>Data:</strong> ${escapeHtml(formatBusinessDate(input.startsAt))}</p>
    <p><strong>Godzina:</strong> ${escapeHtml(formatBusinessTime(input.startsAt))}</p>
    <p><strong>Klientka:</strong> ${escapeHtml(input.clientName)}</p>
    <p><strong>Telefon:</strong> ${escapeHtml(input.clientPhone)}</p>
    ${optionalRow("Email", input.clientEmail)}
    ${optionalRow("Wiadomość", input.clientMessage)}
    ${optionalRow("Obecne włosy", input.currentHairImageUrl)}
    ${optionalRow("Inspiracja", input.inspirationImageUrl)}
    <p><a href="${escapeHtml(adminUrl)}">Otwórz rezerwacje w panelu</a></p>
  `;
}

function clientEmailHtml(input: BookingEmailInput) {
  return `
    <h1>Twoja wizyta została zapisana</h1>
    <p>Dziękujemy za rezerwację. Jeśli Justyna będzie potrzebowała doprecyzować szczegóły koloryzacji, skontaktuje się z Tobą.</p>
    <p><strong>Usługa:</strong> ${escapeHtml(input.serviceName)}</p>
    <p><strong>Data:</strong> ${escapeHtml(formatBusinessDate(input.startsAt))}</p>
    <p><strong>Godzina:</strong> ${escapeHtml(formatBusinessTime(input.startsAt))}</p>
  `;
}

export async function sendPublicBookingEmails(input: BookingEmailInput) {
  const date = formatBusinessDate(input.startsAt);
  const time = formatBusinessTime(input.startsAt);
  const adminEmail = getAdminEmail();

  if (adminEmail) {
    const subject = `Nowa rezerwacja: ${input.serviceName} - ${date} ${time}`;

    await createEmailLog({
      bookingId: input.bookingId,
      recipient: adminEmail,
      subject,
      type: "ADMIN_BOOKING_NOTIFICATION",
      send: async () => {
        const result = await getResend().emails.send({
          from: getFromEmail(),
          to: adminEmail,
          subject,
          html: adminEmailHtml(input),
        });

        return { id: result.data?.id ?? null };
      },
    });
  }

  if (input.clientEmail) {
    const subject = "Potwierdzenie rezerwacji u Justyny";

    await createEmailLog({
      bookingId: input.bookingId,
      recipient: input.clientEmail,
      subject,
      type: "CLIENT_BOOKING_CONFIRMATION",
      send: async () => {
        const result = await getResend().emails.send({
          from: getFromEmail(),
          to: input.clientEmail as string,
          subject,
          html: clientEmailHtml(input),
        });

        return { id: result.data?.id ?? null };
      },
    });
  }
}
