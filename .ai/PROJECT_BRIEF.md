# Project Brief

## Project

Private booking website and installable PWA for Justyna, a hairdresser specializing in hair coloring.

This app is a small, elegant appointment booking system for one colorist. It is not a SaaS, not a marketplace, and not a Booksy clone. It exists to let clients book suitable color services, share hair goals and optional image links, and let Justyna manage color appointments without manual message back-and-forth.

## Primary Goals

- Let clients view color services and book an available appointment from a mobile-first public website.
- Support colorist-specific services with "Cena od", buffer time, online-bookable flags, and consultation requirements.
- Prevent double-booking at the database and application levels.
- Send email notifications using Resend.
- Provide a private admin panel where Justyna can manage bookings, services, working hours, and blocked dates.
- Support PWA installation for quick access on mobile devices.
- Keep the first version small, maintainable, and easy to deploy.

## Non-Goals

- No online payments.
- No client accounts.
- No marketplace or multi-provider scheduling.
- No multi-tenant SaaS architecture.
- No reviews, ratings, loyalty points, vouchers, gift cards, packages, or subscriptions.
- No employee management.
- No complex CRM.
- No native mobile apps.

## Audience

### Clients

Clients are mostly mobile users who want to quickly choose a service, select a suitable time, enter contact details, and receive confirmation. The client flow must feel calm, clear, and trustworthy.

### Admin

Justyna needs a simple operational panel for daily work. The admin panel should prioritize fast scanning, clear status labels, and minimal clicks.

## Language Rules

- User-facing interface language: Polish.
- Email content language: Polish.
- Code, variable names, database fields, routes, and comments: English.
- Internal documentation: English.

## Tech Stack

- Next.js App Router
- React
- Tailwind CSS
- Prisma
- PostgreSQL
- Resend
- PWA

## Product Tone

The website should feel elegant, private, warm, and professional. It should resemble a focused hair colorist booking experience, not a generic enterprise dashboard or a large commercial platform.

## Core User Flows

### Client Booking Flow

1. Client lands on the public homepage.
2. Client reviews available services.
3. Client selects one service.
4. Client selects a date.
5. Client selects an available time slot.
6. Client enters name, phone, and optional email/message.
7. Client confirms the booking.
8. System creates the booking only if the slot is still available.
9. System sends confirmation emails to Justyna and, when email is provided, to the client.
10. Client sees a clear success screen.

### Admin Daily Flow

1. Justyna signs in to the admin area.
2. She sees upcoming bookings first.
3. She can confirm, cancel, or mark bookings as completed.
4. She can add or edit services.
5. She can adjust regular working hours.
6. She can block dates or time ranges for holidays, illness, private appointments, or other unavailable periods.

## Success Criteria

- A client can book an appointment on a phone in under two minutes.
- Double-booking is prevented even when two users submit the same slot at nearly the same time.
- Admin can change schedule availability without code changes.
- Public pages are fast, responsive, accessible, and installable as a PWA.
- The codebase remains small and understandable.
