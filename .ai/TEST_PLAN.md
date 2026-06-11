# Test Plan

## Priorities

Test the parts that can lose bookings, leak data, or confuse clients.

Highest priority:

- Availability generation.
- Double-booking prevention.
- Booking creation.
- Admin rescheduling.
- Working hours and blocked dates.
- Validation.

## Unit Tests

### Availability

Test:

- Slots are generated within working hours.
- Slots use service duration.
- Slots use service buffer minutes.
- Slots do not exceed the end of a working interval.
- Multiple working intervals on the same day work.
- Closed days return no slots.
- Blocked full days remove all slots.
- Blocked partial ranges remove overlapping slots.
- Existing active bookings remove overlapping slots.
- Cancelled bookings do not remove slots.
- Variable service durations produce correct availability.
- Services requiring consultation return no normal public slots.
- Services that are not bookable online return no normal public slots.

### Booking Conflict Logic

Test overlap cases:

- Same start time conflicts.
- Requested start inside existing booking conflicts.
- Requested end inside existing booking conflicts.
- Requested booking fully covers existing booking conflicts.
- Adjacent booking ending exactly at requested start is allowed.
- Adjacent booking starting exactly at requested end is allowed.
- Cancelled existing booking is ignored.

### Validation

Test:

- Missing client name fails.
- Missing phone fails.
- Invalid email fails when provided.
- Missing consent fails.
- Inactive service cannot be publicly booked.
- Non-online-bookable service cannot be publicly booked.
- Consultation-required service cannot be publicly booked directly.
- Invalid date/time fails.
- Invalid working hour ranges fail.
- Overlapping working hours fail.

## Integration Tests

Test with a real or test PostgreSQL database where practical.

### Public Booking

Scenarios:

- Client books a valid slot successfully.
- Two simultaneous booking attempts for the same slot result in one success and one conflict.
- Booking an unavailable blocked slot fails.
- Booking outside working hours fails.
- Booking inactive service fails.
- Successful booking creates expected database record.

### Admin

Scenarios:

- Unauthenticated user cannot access admin pages/actions.
- Admin can create a service.
- Admin can deactivate a service.
- Admin can edit working hours.
- Admin can create blocked time.
- Admin can reschedule a booking to an available slot.
- Admin cannot reschedule a booking into a conflicting slot.
- Admin cancellation makes the slot available again.

### Email

Scenarios:

- New public booking queues/sends admin notification.
- Client confirmation is sent only when client email exists.
- Cancellation email is sent when client email exists.
- Email failure is logged and does not delete the booking.

## End-to-End Tests

Use browser tests for the most important flows.

### Mobile Public Flow

Viewport:

- Mobile width, for example 390px.

Test:

1. Open homepage.
2. Start booking.
3. Select service.
4. Select date.
5. Select time.
6. Fill client details.
7. Submit.
8. See success screen.

### Slot Conflict Flow

Test:

1. Load available slots.
2. Create a booking for a slot in the database or another browser flow.
3. Submit booking for the stale slot.
4. Confirm the UI shows the Polish unavailable-slot message.

### Admin Flow

Test:

1. Sign in as admin.
2. View upcoming bookings.
3. Change booking status.
4. Add blocked time.
5. Confirm blocked time affects public availability.

## Manual QA Checklist

Before shipping MVP:

- Public pages look good on mobile.
- Booking can be completed with one hand on a phone.
- Polish text is natural and consistent.
- No English leaks into user-facing UI.
- Admin pages are protected.
- No public route exposes client data.
- Double-booking prevention works under concurrent attempts.
- Emails render correctly.
- PWA can be installed.
- Offline fallback appears when offline.

## Commands

Use project-specific scripts once available. Expected scripts may include:

- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run build`

Do not claim tests pass unless they were actually run.
