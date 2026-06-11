# Codex Instructions

## First Rule

Before modifying application code, read the relevant local Next.js documentation in `node_modules/next/dist/docs/`. This project uses a Next.js version with breaking changes from older assumptions.

For App Router work, start with:

- `node_modules/next/dist/docs/01-app/index.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`

## Project Identity

Build a private booking website and PWA for one person: Justyna, a hairdresser specializing in hair coloring.

Do not turn this into:

- A SaaS app.
- A Booksy clone.
- A marketplace.
- A multi-tenant product.
- A generic appointment platform.

## Implementation Principles

- Keep scope small.
- Prefer simple server-side logic over complex client state.
- Build mobile-first.
- Use Polish for all user-visible text.
- Use English for code, database schema, variables, route names, and comments.
- Use Tailwind CSS for styling.
- Use Prisma for database access.
- Use PostgreSQL as the source of truth.
- Use Resend for email.
- Use strict validation for all server mutations.
- Treat booking availability as security-sensitive business logic.
- Treat hair color service configuration as domain-specific: price is "from", some services require consultation, and buffer time blocks the calendar.

## Architecture Guidance

Prefer this structure unless the Next.js docs for this version require otherwise:

- `app/` for routes, layouts, pages, route handlers, and server actions.
- `components/` for reusable UI components.
- `lib/` for server utilities, Prisma client, validation, availability logic, email helpers, auth helpers, and date/time helpers.
- `prisma/` for Prisma schema and migrations.
- `public/` for PWA icons, manifest-related files, and static assets.

Keep booking logic centralized. Do not duplicate availability calculations across pages, route handlers, and components.

Suggested core modules:

- `lib/db.ts`
- `lib/auth.ts`
- `lib/availability.ts`
- `lib/dates.ts`
- `lib/email.ts`
- `lib/validation.ts`

## Server/Client Boundary

- Use Server Components by default.
- Use Client Components only for interactive UI, such as date pickers, slot selection, dialogs, forms that need immediate local interaction, and admin controls.
- Keep secrets and database logic on the server only.
- Never import Prisma into Client Components.

## Booking Rules

Availability must be calculated from:

- Active services.
- Service duration.
- Service buffer minutes.
- Whether a service is bookable online.
- Whether a service requires consultation.
- Weekly working hours.
- Blocked dates and blocked time ranges.
- Existing non-cancelled bookings.

Booking creation must:

- Validate input on the server.
- Normalize date/time handling to the configured timezone.
- Recompute availability on the server.
- Run inside a database transaction.
- Block the full duration plus buffer.
- Fail clearly if the requested slot is no longer available.
- Create the booking only once.
- Send emails after successful database commit.

## Admin Rules

Admin area must be private. Do not expose admin routes or actions to anonymous users.

Admin mutations must validate:

- Authentication.
- Input shape.
- Business rules.
- Date/time conflicts.

Admin should be able to:

- Manage bookings.
- Manage services.
- Manage working hours.
- Manage blocked dates.

## Date and Time Rules

- Use `Europe/Warsaw` as the business timezone.
- Store appointment start and end as timestamps in the database.
- Display dates and times in Polish locale.
- Do not rely only on browser timezone for booking logic.
- Avoid ambiguous string parsing.

## UI Rules

- Follow `.ai/UI_UX_GUIDELINES.md`.
- Make the public flow elegant, calm, and beauty-salon appropriate.
- Make the admin flow practical and fast to scan.
- Use responsive layouts from the beginning.

## Testing Rules

- Follow `.ai/TEST_PLAN.md`.
- Prioritize tests for availability and double-booking prevention.
- Add tests when changing booking rules, admin mutations, validation, or email behavior.

## What To Avoid

- Do not add payments.
- Do not add client accounts.
- Do not add multi-provider logic.
- Do not add multi-tenant database fields unless explicitly requested.
- Do not overbuild analytics, reporting, or CRM features.
- Do not introduce complex state management unless a real need appears.
