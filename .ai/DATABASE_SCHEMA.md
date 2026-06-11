# Database Schema

## Database

Use PostgreSQL with Prisma.

The database is for one private booking business. Do not add tenant, organization, marketplace, provider, or team models unless explicitly requested later.

## Timezone

Business timezone: `Europe/Warsaw`.

Store appointment timestamps as absolute timestamps. Display them in Polish locale and Europe/Warsaw time.

## Core Models

### AdminUser

Private admin account for Justyna.

Fields:

- `id` string/cuid primary key.
- `email` string unique.
- `passwordHash` string.
- `name` string nullable.
- `createdAt` DateTime default now.
- `updatedAt` DateTime updated at.

Notes:

- Keep admin auth simple.
- Do not create client user accounts.

### Service

Bookable or consultation-only hair color service.

Fields:

- `id` string/cuid primary key.
- `name` string.
- `description` string nullable.
- `durationMinutes` integer.
- `bufferMinutes` integer default 0.
- `priceFromCents` integer.
- `bookableOnline` boolean default true.
- `requiresConsultation` boolean default false.
- `consultationMessage` string nullable.
- `isActive` boolean default true.
- `displayOrder` integer default 0.
- `createdAt` DateTime default now.
- `updatedAt` DateTime updated at.

Rules:

- Duration must be positive.
- Price is stored as "from" price in grosze as integer.
- Duration plus buffer blocks availability.
- Services that require consultation should not show normal public time slots.
- Services that are not bookable online should show a consultation CTA instead of a booking slot grid.
- Inactive services are hidden from public booking.
- Do not hard-delete services with historical bookings.

### Booking

Client appointment.

Fields:

- `id` string/cuid primary key.
- `serviceId` string foreign key to `Service`.
- `clientName` string.
- `clientPhone` string.
- `clientEmail` string nullable.
- `clientMessage` string nullable.
- `inspirationImageUrl` string nullable.
- `currentHairImageUrl` string nullable.
- `adminNote` string nullable.
- `colorFormulaNote` string nullable.
- `startsAt` DateTime.
- `endsAt` DateTime.
- `status` enum `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `NO_SHOW`.
- `source` enum `PUBLIC`, `ADMIN`.
- `createdAt` DateTime default now.
- `updatedAt` DateTime updated at.
- `cancelledAt` DateTime nullable.

Relations:

- Booking belongs to Service.

Indexes:

- `startsAt`.
- `endsAt`.
- `status`.
- `serviceId`.
- Composite index on `startsAt`, `endsAt`, `status`.

Double-booking:

- Application logic must reject overlaps with pending/confirmed bookings using the full blocked interval including service buffer.
- A plain unique index on `startsAt` is not sufficient because services can have variable duration.
- If using PostgreSQL exclusion constraints, add them through a manual migration because Prisma may not fully model them.
- At minimum, booking create/update must run in a transaction and perform an overlap check before writing.

Overlap condition:

An existing active booking overlaps a requested booking when:

- existing status is `PENDING` or `CONFIRMED`, and
- `existing.startsAt < requested.endsAt`, and
- `existing.endsAt > requested.startsAt`.

### WorkingHour

Weekly schedule.

Fields:

- `id` string/cuid primary key.
- `weekday` integer, 0-6, where 0 is Sunday.
- `startMinutes` integer, minutes after midnight.
- `endMinutes` integer, minutes after midnight.
- `isActive` boolean default true.
- `createdAt` DateTime default now.
- `updatedAt` DateTime updated at.

Rules:

- Multiple intervals per weekday are allowed.
- `startMinutes` must be lower than `endMinutes`.
- Values must be from 0 to 1440.
- Overlapping working-hour intervals for the same weekday should be rejected.

### BlockedTime

Full-day or partial unavailable period.

Fields:

- `id` string/cuid primary key.
- `startsAt` DateTime.
- `endsAt` DateTime.
- `reason` string nullable.
- `createdAt` DateTime default now.
- `updatedAt` DateTime updated at.

Rules:

- Blocks apply to all services.
- `startsAt` must be before `endsAt`.
- Any slot overlapping a block is unavailable.

### EmailLog

Optional but useful for debugging transactional email delivery.

Fields:

- `id` string/cuid primary key.
- `bookingId` string nullable foreign key to `Booking`.
- `recipient` string.
- `subject` string.
- `type` enum `ADMIN_NEW_BOOKING`, `CLIENT_CONFIRMATION`, `CLIENT_CANCELLATION`, `CLIENT_UPDATE`, `ADMIN_NOTIFICATION`.
- `resendId` string nullable.
- `status` enum `QUEUED`, `SENT`, `FAILED`.
- `error` string nullable.
- `createdAt` DateTime default now.

## Suggested Enums

```prisma
enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
  NO_SHOW
}

enum BookingSource {
  PUBLIC
  ADMIN
}

enum EmailType {
  ADMIN_NEW_BOOKING
  CLIENT_CONFIRMATION
  CLIENT_CANCELLATION
  CLIENT_UPDATE
  ADMIN_NOTIFICATION
}

enum EmailStatus {
  QUEUED
  SENT
  FAILED
}
```

## Availability Query Inputs

Availability generation should accept:

- `serviceId`.
- Date in business timezone.
- Optional slot interval, for example 15 minutes.

It should return:

- Available slot start times.
- Enough metadata for UI display.

## Seed Data

Seed only minimal local development data:

- One admin user.
- A few example services.
- Standard working hours.

Do not seed fake tenants, fake staff, or fake client accounts.
