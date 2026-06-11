# Deployment checklist

This app is a private booking website and PWA for one hair colorist. It is not a SaaS product.

## Required environment variables

Set these in production before deploying:

```env
DATABASE_URL=
SESSION_SECRET=
ADMIN_EMAIL=
ADMIN_SEED_PASSWORD=
RESEND_API_KEY=
FROM_EMAIL=
NEXT_PUBLIC_SITE_URL=
```

Notes:

- `DATABASE_URL` must point to the production PostgreSQL database.
- `SESSION_SECRET` must be a long random value. Do not reuse the local development value.
- `ADMIN_EMAIL` is the admin login email.
- `ADMIN_SEED_PASSWORD` is only for initial admin creation or reseeding. Change it after first setup if needed.
- `RESEND_API_KEY` enables email notifications.
- `FROM_EMAIL` should be a verified sender/domain in Resend before real-user testing.
- `NEXT_PUBLIC_SITE_URL` should be the deployed site URL, for example `https://example.com`.

## Production database migration

Run migrations against the production database:

```bash
npx prisma migrate deploy
```

Do not use `prisma migrate dev` in production.

## Create or seed the admin user

For the first test deployment, set `ADMIN_EMAIL` and `ADMIN_SEED_PASSWORD`, then run:

```bash
npm run db:seed
```

The seed creates or updates one admin user and example colorist data. For a clean real deployment, review seeded services, bookings, working hours, and blocked times in the admin panel before inviting clients.

If production should not contain demo bookings, remove or adjust them after seeding from the admin panel or replace the seed with a one-admin-only setup before final launch.

## Build and start

Before deploying, verify locally:

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

Then deploy using the chosen host. For Vercel, connect the project, set the environment variables, and let Vercel run the Next.js build.

## Post-deploy smoke test

After deployment:

1. Open `/services` and confirm active services are visible.
2. Open `/booking` on a phone-sized viewport.
3. Choose a bookable service.
4. Choose a date and time.
5. Fill name, phone, optional email, message, and required consent.
6. Confirm the booking and verify the success page.
7. Log in at `/admin/login`.
8. Confirm the new booking appears in `/admin/bookings`.
9. Check that `/api/admin/bookings` returns unauthorized when logged out.
10. If Resend is configured, verify email logs in the booking card.

## Privacy and safety checklist

- Keep `.env` and production secrets out of git.
- Use a strong `SESSION_SECRET`.
- Use a strong admin password.
- Confirm `FROM_EMAIL` is configured for the real sender.
- Confirm public APIs expose only services and availability slots, not client data.
- Confirm admin routes redirect to `/admin/login` when logged out.
