# Implementation Plan

## Current Domain

Private booking app and PWA for Justyna, one hairdresser specializing in hair coloring.

This is not a SaaS, not a marketplace, and not a Booksy clone.

## Current Implemented Foundation

- Prisma models for admin, services, bookings, working hours, blocked times, and email logs.
- Colorist-specific service fields:
  - `priceFromCents`
  - `durationMinutes`
  - `bufferMinutes`
  - `bookableOnline`
  - `requiresConsultation`
  - `consultationMessage`
  - `displayOrder`
  - `isActive`
- Booking fields for hair-color context:
  - client details
  - desired-effect message
  - optional current hair image URL
  - optional inspiration image URL
  - admin note
  - color formula note
- Public API routes for services, availability, and booking.
- Protected admin panel for bookings, services, working hours, and blocked times.
- Mobile-first public homepage, booking flow, success page, manifest, icons, service worker, and offline page.

## Current Availability Rules

- Public slots are generated only for active services where `bookableOnline = true` and `requiresConsultation = false`.
- The blocking interval is `durationMinutes + bufferMinutes`.
- Long color services must fully fit inside a working-hour interval.
- Pending and confirmed bookings block availability.
- Cancelled bookings do not block availability.
- Adjacent bookings are allowed only when the previous booking, including buffer, ends exactly at or before the next start.

## Next Implementation Priorities

1. Run and review the Prisma migration for the service rename from `priceCents` to `priceFromCents`.
2. Manually test public booking for:
   - normal online color service
   - buffer-aware long service
   - consultation-required service
   - non-bookable service
3. Manually test admin booking and note editing for color formulas.
4. Add transactional email once booking behavior is stable.

## Explicitly Deferred

- Payments.
- Deposits.
- Real file uploads.
- Client accounts.
- Multi-staff or multi-tenant support.
- SMS.
