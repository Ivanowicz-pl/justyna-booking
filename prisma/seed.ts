import "dotenv/config";

import { randomBytes, scryptSync } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";

import { BookingSource, BookingStatus, PrismaClient } from "../lib/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ?? "postgresql://localhost:5432/justyna_booking",
});
const prisma = new PrismaClient({ adapter });

function hashSeedPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const digest = scryptSync(password, salt, 64).toString("hex");

  return `scrypt:${salt}:${digest}`;
}

function warsawDate(year: number, month: number, day: number, hour: number, minute = 0) {
  return new Date(Date.UTC(year, month - 1, day, hour - 2, minute));
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "justyna@example.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!adminPassword) {
    throw new Error("ADMIN_SEED_PASSWORD must be set before seeding the admin user.");
  }

  await prisma.emailLog.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.blockedTime.deleteMany({});
  await prisma.workingHour.deleteMany({});

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "Justyna",
      passwordHash: hashSeedPassword(adminPassword),
    },
    create: {
      email: adminEmail,
      name: "Justyna",
      passwordHash: hashSeedPassword(adminPassword),
    },
  });

  const services = [
    {
      id: "seed-service-toning-gloss",
      name: "Tonowanie blond / gloss",
      description:
        "Odświeżenie koloru, nadanie połysku i delikatna korekta odcienia po rozjaśnianiu.",
      durationMinutes: 75,
      bufferMinutes: 15,
      priceFromCents: 18000,
      bookableOnline: true,
      requiresConsultation: false,
      consultationMessage: null,
      displayOrder: 1,
      isActive: true,
    },
    {
      id: "seed-service-single-color",
      name: "Koloryzacja jednolita z pielęgnacją",
      description:
        "Elegancka zmiana lub odświeżenie koloru na całej długości z dobraną pielęgnacją.",
      durationMinutes: 150,
      bufferMinutes: 30,
      priceFromCents: 32000,
      bookableOnline: true,
      requiresConsultation: false,
      consultationMessage: null,
      displayOrder: 2,
      isActive: true,
    },
    {
      id: "seed-service-balayage",
      name: "Balayage / rozświetlenie przy twarzy",
      description:
        "Miękkie przejścia, refleksy i personalizowane rozświetlenie dopasowane do urody.",
      durationMinutes: 240,
      bufferMinutes: 45,
      priceFromCents: 52000,
      bookableOnline: true,
      requiresConsultation: false,
      consultationMessage: null,
      displayOrder: 3,
      isActive: true,
    },
    {
      id: "seed-service-care",
      name: "Pielęgnacja odbudowująca po koloryzacji",
      description:
        "Zabieg wzmacniający włosy po koloryzacji, domykający kolor i poprawiający blask.",
      durationMinutes: 60,
      bufferMinutes: 15,
      priceFromCents: 14000,
      bookableOnline: true,
      requiresConsultation: false,
      consultationMessage: null,
      displayOrder: 4,
      isActive: true,
    },
    {
      id: "seed-service-color-correction",
      name: "Korekta koloru po nieudanej koloryzacji",
      description:
        "Złożona usługa dla nierównego koloru, plam lub dużej zmiany. Wymaga wcześniejszej konsultacji.",
      durationMinutes: 300,
      bufferMinutes: 60,
      priceFromCents: 65000,
      bookableOnline: false,
      requiresConsultation: true,
      consultationMessage:
        "Przed korektą koloru Justyna potrzebuje zobaczyć aktualny stan włosów i historię koloryzacji.",
      displayOrder: 5,
      isActive: true,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: service,
      create: service,
    });
  }

  await prisma.workingHour.createMany({
    data: [
      { weekday: 1, startMinutes: 9 * 60, endMinutes: 17 * 60 },
      { weekday: 2, startMinutes: 10 * 60, endMinutes: 18 * 60 },
      { weekday: 3, startMinutes: 9 * 60, endMinutes: 17 * 60 },
      { weekday: 4, startMinutes: 11 * 60, endMinutes: 19 * 60 },
      { weekday: 5, startMinutes: 9 * 60, endMinutes: 16 * 60 },
      { weekday: 6, startMinutes: 9 * 60, endMinutes: 14 * 60 },
    ],
  });

  await prisma.blockedTime.createMany({
    data: [
      {
        startsAt: warsawDate(2026, 6, 18, 13, 0),
        endsAt: warsawDate(2026, 6, 18, 16, 0),
        reason: "Szkolenie z koloryzacji blond",
      },
      {
        startsAt: warsawDate(2026, 6, 27, 0, 0),
        endsAt: warsawDate(2026, 6, 28, 0, 0),
        reason: "Dzień wolny",
      },
    ],
  });

  await prisma.booking.createMany({
    data: [
      {
        serviceId: "seed-service-toning-gloss",
        clientName: "Anna Kowalska",
        clientPhone: "+48 501 234 567",
        clientEmail: "anna@example.com",
        clientMessage: "Chciałabym ochłodzić blond i dodać więcej połysku.",
        currentHairImageUrl: "https://example.com/anna-wlosy.jpg",
        inspirationImageUrl: "https://example.com/chlodny-blond.jpg",
        startsAt: warsawDate(2026, 6, 15, 10, 0),
        endsAt: warsawDate(2026, 6, 15, 11, 30),
        status: BookingStatus.CONFIRMED,
        source: BookingSource.PUBLIC,
      },
      {
        serviceId: "seed-service-single-color",
        clientName: "Magdalena Nowak",
        clientPhone: "+48 602 345 678",
        clientEmail: "magda@example.com",
        clientMessage: "Naturalny ciepły brąz, bez mocnego przyciemniania.",
        adminNote: "Klientka lubi spokojne, naturalne odcienie.",
        startsAt: warsawDate(2026, 6, 16, 12, 0),
        endsAt: warsawDate(2026, 6, 16, 15, 0),
        status: BookingStatus.CONFIRMED,
        source: BookingSource.ADMIN,
      },
      {
        serviceId: "seed-service-balayage",
        clientName: "Karolina Zielińska",
        clientPhone: "+48 733 456 789",
        clientEmail: null,
        clientMessage:
          "Marzy mi się delikatne rozświetlenie przy twarzy, ale bez dużego kontrastu.",
        colorFormulaNote: "Poprzednio: poziom 7, toner beżowy.",
        startsAt: warsawDate(2026, 6, 20, 9, 0),
        endsAt: warsawDate(2026, 6, 20, 13, 45),
        status: BookingStatus.CONFIRMED,
        source: BookingSource.PUBLIC,
      },
      {
        serviceId: "seed-service-care",
        clientName: "Ewa Wiśniewska",
        clientPhone: "+48 780 111 222",
        clientEmail: "ewa@example.com",
        clientMessage: "Termin przeniesiony, proszę nie blokować dostępności.",
        startsAt: warsawDate(2026, 6, 19, 10, 0),
        endsAt: warsawDate(2026, 6, 19, 11, 15),
        status: BookingStatus.CANCELLED,
        source: BookingSource.PUBLIC,
        cancelledAt: warsawDate(2026, 6, 12, 12, 0),
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
