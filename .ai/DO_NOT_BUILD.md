# Do Not Build

This file protects the MVP from scope creep.

## Product Boundaries

Do not build a SaaS platform.

Do not build a Booksy clone.

Do not build a marketplace.

This is a private booking system for one person: Justyna, a hair colorist.

## Explicitly Out of Scope

Do not build:

- Payments.
- Deposits.
- Online checkout.
- Stripe integration.
- Client accounts.
- Client login.
- Client profiles.
- Marketplace search.
- Multiple providers.
- Staff calendars.
- Multi-tenant organizations.
- Reviews.
- Ratings.
- Loyalty points.
- Referral system.
- Gift cards.
- Coupons.
- Subscriptions.
- Memberships.
- Packages.
- SMS sending.
- Native mobile apps.
- Chat.
- Video calls.
- Complex CRM.
- Advanced analytics dashboards.
- Marketing automation.
- Waitlist.
- Recurring appointments.
- Resource management such as rooms or equipment.
- Inventory management.
- Payroll.
- Invoicing.

Do not build color deposits yet. Leave small TODO comments only if useful.

## Avoid These Technical Choices Unless Explicitly Requested

- Multi-tenant schema.
- Role-based access control beyond one admin.
- Complex global state management.
- Microservices.
- Event queues.
- Custom calendar engine beyond simple appointment availability.
- Heavy UI frameworks that slow down the project.
- Premature caching of booking availability.
- Public APIs intended for third-party integrations.

## Acceptable Later Additions Only If Requested

These may be useful someday but must not be included in MVP:

- Public cancellation links.
- SMS notifications.
- Calendar export.
- Simple analytics.
- Client rebooking shortcut.
- Admin calendar view.
- Staging environment.

## Decision Rule

If a feature does not directly help a client book an appointment or help Justyna manage appointments, services, working hours, or blocked dates, do not build it.
