# Deployment

## Target

Deploy as a small production Next.js app with PostgreSQL, Prisma migrations, Resend email, and PWA assets.

The deployment should remain simple. Avoid infrastructure designed for SaaS scale.

## Environments

Recommended environments:

- Local development.
- Production.

Optional later:

- Preview/staging.

## Required Services

- PostgreSQL database.
- Resend account and verified sending domain/email.
- Hosting platform that supports the chosen Next.js version and App Router.

## Environment Variables

Required:

- `DATABASE_URL`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `ADMIN_EMAIL`
- `AUTH_SECRET`

Recommended:

- `NEXT_PUBLIC_SITE_URL`

Rules:

- Production secrets must be set in the hosting provider's environment settings.
- Do not commit `.env` files.
- Use a strong random `AUTH_SECRET`.

## Database Deployment

Use Prisma migrations.

Production checklist:

- Create production PostgreSQL database.
- Set `DATABASE_URL`.
- Run Prisma migrations.
- Seed only the required admin user and initial service/working-hour data.
- Verify timezone behavior with Europe/Warsaw dates.

## PWA Deployment

Checklist:

- Manifest is served correctly.
- Icons are available in required sizes.
- Theme color matches UI.
- Service worker or PWA integration is production-safe.
- Offline fallback works.
- Booking submission requires network and fails gracefully offline.

## Email Deployment

Checklist:

- Verify sender domain or sender email in Resend.
- Set `RESEND_FROM_EMAIL`.
- Test admin notification.
- Test client confirmation.
- Test cancellation/update email.
- Confirm Polish email content.

## Pre-Deploy Checklist

Run and verify:

- Lint.
- Tests.
- Production build.
- Prisma migration status.
- Manual mobile booking flow.
- Admin login and core admin flows.
- Email delivery in production-like settings.
- PWA installability.

## Post-Deploy Checklist

After first production deploy:

- Create or verify admin account.
- Confirm active services.
- Confirm working hours.
- Confirm blocked dates.
- Make one test booking.
- Confirm no double booking for the same slot.
- Confirm emails are received.
- Remove test booking or mark it cancelled.

## Backups

Because bookings are operationally important:

- Enable automated database backups if available.
- Document how to restore a backup.
- Do not rely on email inboxes as the source of truth.

## Monitoring

Keep monitoring simple:

- Hosting logs.
- Database errors.
- Email send failures.
- Booking creation failures.

Avoid adding heavy analytics in MVP.

