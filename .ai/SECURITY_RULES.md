# Security Rules

## Scope

This is a private booking app for one person. Security should be practical and strict without adding unnecessary enterprise complexity.

## Authentication

Only Justyna needs an admin account.

Requirements:

- Admin routes must require authentication.
- Admin mutations must verify authentication on the server.
- Store only password hashes, never plain passwords.
- Use secure cookies for sessions.
- Use `HttpOnly`, `Secure`, and `SameSite=Lax` or stricter where appropriate.
- Add a logout action.

Do not add client accounts.

## Authorization

There is one admin role. Do not build role-based access control unless explicitly requested later.

Rules:

- Public users can read active services and availability.
- Public users can create bookings.
- Public users cannot list all bookings.
- Public users cannot read client data from existing bookings.
- Only admin can manage bookings, services, working hours, and blocked dates.

## Input Validation

Validate every mutation on the server.

Validate:

- Required strings.
- Email format when provided.
- Phone format with lenient Polish-friendly handling.
- Date/time format.
- Service existence and active state.
- Consent acceptance for public booking.
- Working hour ranges.
- Blocked time ranges.
- Booking conflicts.

Never trust client-side validation alone.

## Double-Booking Protection

This is a critical security and integrity rule.

Booking creation and rescheduling must:

- Run server-side.
- Recompute service duration.
- Check for overlaps with active bookings.
- Check working hours and blocked times.
- Use a database transaction.
- Return a safe, user-friendly conflict error when unavailable.

Cancelled bookings should not block slots.

## Data Privacy

Client data is private.

Collected data:

- Name.
- Phone.
- Optional email.
- Optional message.

Rules:

- Collect only data needed for booking.
- Do not expose client data in public routes.
- Do not log full client messages or unnecessary personal data.
- Avoid sending sensitive data to analytics tools.
- Keep admin pages out of public indexing.

## Rate Limiting and Abuse Prevention

Add lightweight protection for public booking creation:

- Rate limit by IP where feasible.
- Consider a simple honeypot field.
- Avoid CAPTCHA in the MVP unless spam becomes a real problem.

## Email Safety

Use Resend only from server-side code.

Rules:

- Store API keys only in environment variables.
- Do not expose Resend keys to the client.
- Sanitize user-provided content before including it in emails.
- Email failures should not roll back a successfully committed booking.
- Log failed email sends without exposing secrets.

## Environment Variables

Expected variables:

- `DATABASE_URL`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `ADMIN_EMAIL`
- `AUTH_SECRET`
- Optional: `NEXT_PUBLIC_SITE_URL`

Rules:

- Do not commit `.env` files.
- Do not print secrets in logs.
- Use separate development and production values.

## Headers and Browser Safety

Use reasonable security headers where supported:

- `X-Frame-Options` or CSP frame ancestors.
- `X-Content-Type-Options: nosniff`.
- Referrer policy.
- Basic Content Security Policy if practical.

Do not add overly complex CSP until assets and email/PWA requirements are known.

## Admin Route Protection

Admin routes should use a clear route namespace, for example:

- `/admin`
- `/admin/bookings`
- `/admin/services`
- `/admin/schedule`
- `/admin/blocked`

Protect all routes and server mutations under this namespace.

