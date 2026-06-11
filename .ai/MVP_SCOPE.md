# MVP Scope

## Build Only This

The MVP is a private booking website and PWA for Justyna, a hairdresser specializing in hair coloring. Build the smallest complete system that supports public booking and private schedule management for one colorist.

## Public Pages

### Homepage

- Polish copy.
- Short introduction for Justyna and the service style.
- Clear primary action: "Umow wizyte".
- Highlight a few active services.
- Mobile-first layout.
- No marketing-heavy sections.

### Services

- List active services.
- Show service name, description, duration, buffer-aware availability, and "Cena od".
- Show whether a service requires consultation.
- Services that are not bookable online should show "Napisz / zadzwoń w sprawie konsultacji" instead of normal slot booking.
- Services should be managed from the admin panel.
- A service can be hidden without deleting historical bookings.

### Booking Flow

Required steps:

1. Select service.
2. Select date.
3. Select available time.
4. Enter client details.
5. Review and submit.
6. Show success state.

Required client fields:

- Full name.
- Phone number.
- Optional email.
- Optional message.
- Optional current hair image URL placeholder.
- Optional inspiration image URL placeholder.
- Required consent checkbox for processing contact data for booking purposes.

The booking flow must:

- Use Polish labels and validation messages.
- Prevent selecting unavailable dates and times.
- Re-check availability on submission.
- Only allow direct public booking for active, online-bookable services that do not require consultation.
- Use service duration plus buffer minutes as the blocking window.
- Display a friendly error if the slot was taken before submission.
- Never expose admin-only data.

## Admin Panel

Admin pages must be protected and private.

### Admin Dashboard

- Upcoming bookings, sorted by soonest first.
- Today and next 7 days should be easy to scan.
- Booking status labels.
- Quick actions: confirm, cancel, complete.

### Bookings Management

- View upcoming and past bookings.
- Filter by date range and status.
- Create manual booking.
- Edit booking time, service, client details, and notes.
- Cancel booking.
- Mark booking as completed or no-show.

### Services Management

- Create service.
- Edit service.
- Toggle service active/inactive.
- Set name, description, duration in minutes, buffer in minutes, price-from in PLN, online-bookable flag, consultation flag, optional consultation message, and optional display order.
- Do not hard-delete a service that has bookings.

### Working Hours

- Configure weekly working hours.
- Allow multiple intervals per day, for example 09:00-13:00 and 15:00-19:00.
- Allow marking a weekday as closed.
- Use Europe/Warsaw as the scheduling timezone.

### Blocked Dates

- Create full-day blocks.
- Create partial-day time range blocks.
- Add optional internal reason.
- Blocks must remove affected slots from public availability.

## Email Notifications

Use Resend for transactional emails.

Send to Justyna when:

- New booking is created.
- Booking is cancelled by admin.
- Booking is manually changed by admin.

Send to client when email is provided:

- Booking confirmation.
- Booking cancellation.
- Booking time/service update.

Emails must be concise, in Polish, and include appointment date, time, service, duration, and contact details where appropriate.

## PWA

MVP PWA requirements:

- Web app manifest.
- Installable app name and icons.
- Theme color matching the UI.
- Basic offline fallback page.
- Public pages should remain usable when cached, but booking submission must require network.

## Data Integrity

The app must prevent double-booking:

- Generate availability from services, working hours, blocked dates, and existing active bookings.
- Re-check availability on the server at booking creation/update time.
- Use a database transaction for booking creation/update.
- Add database constraints where practical.
- Treat cancelled bookings as non-blocking.

## Out of Scope

Do not build:

- Payments.
- Deposits.
- Client accounts.
- Login for clients.
- Marketplace search.
- Reviews.
- Loyalty system.
- Coupons.
- Multi-location support.
- Multi-employee calendars.
- SMS sending.
- Waitlist.
- Recurring appointments.
- Advanced analytics.
- Public cancellation links unless explicitly requested later.
