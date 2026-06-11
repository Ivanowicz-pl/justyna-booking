# API Contract

## General

The app may use Server Actions and/or Route Handlers depending on the current Next.js version guidance. Before implementing, read the relevant local docs in `node_modules/next/dist/docs/`.

All public responses and validation messages shown to users should be Polish. Internal code, function names, and payload keys should be English.

## Public API

### Get Active Services

Purpose:

- Display public services available for booking.

Input:

- None.

Output:

```ts
type PublicService = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  bufferMinutes: number;
  priceFromCents: number;
  bookableOnline: boolean;
  requiresConsultation: boolean;
  consultationMessage: string | null;
};
```

Rules:

- Return only active services.
- Sort by `displayOrder`, then name.
- Public UI should show "Cena od" for `priceFromCents`.
- Non-bookable or consultation-required services should show a consultation CTA, not normal slot booking.

### Get Availability

Purpose:

- Return available appointment start times for one service and date.

Input:

```ts
type GetAvailabilityInput = {
  serviceId: string;
  date: string; // YYYY-MM-DD in Europe/Warsaw
};
```

Output:

```ts
type AvailabilitySlot = {
  startsAt: string; // ISO timestamp
  endsAt: string; // ISO timestamp
  label: string; // Polish display label, for example "14:30"
};
```

Rules:

- Reject missing or invalid service.
- Reject inactive services for public booking.
- Return no slots for services that are not `bookableOnline`.
- Return no slots for services that `requiresConsultation`.
- Generate slots from working hours.
- Use `durationMinutes + bufferMinutes` for slot length.
- Remove slots overlapping blocked times.
- Remove slots overlapping active bookings.
- Return an empty array when no slots are available.

### Create Public Booking

Purpose:

- Create a booking from the public booking form.

Input:

```ts
type CreatePublicBookingInput = {
  serviceId: string;
  startsAt: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  clientMessage?: string;
  inspirationImageUrl?: string;
  currentHairImageUrl?: string;
  consentAccepted: boolean;
};
```

Output on success:

```ts
type CreateBookingSuccess = {
  ok: true;
  bookingId: string;
};
```

Output on failure:

```ts
type CreateBookingFailure = {
  ok: false;
  code:
    | "VALIDATION_ERROR"
    | "SERVICE_NOT_FOUND"
    | "SLOT_UNAVAILABLE"
    | "SERVER_ERROR";
  message: string;
  fieldErrors?: Record<string, string>;
};
```

Rules:

- Validate all fields on the server.
- Require consent.
- Compute `endsAt` from service duration on the server.
- Include service buffer in the blocking `endsAt`.
- Only allow active, online-bookable services that do not require consultation.
- Re-check slot availability in a database transaction.
- Do not trust a client-provided `endsAt`.
- Send email notifications only after the booking is committed.

## Admin API

All admin endpoints/actions require admin authentication.

### List Bookings

Input:

```ts
type ListBookingsInput = {
  from?: string;
  to?: string;
  status?: BookingStatus;
};
```

Output:

```ts
type AdminBookingListItem = {
  id: string;
  serviceName: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
};
```

### Create Admin Booking

Same conflict rules as public booking.

Admin may also set:

- `adminNote`.
- `status`.

### Update Booking

Input:

```ts
type UpdateBookingInput = {
  id: string;
  serviceId?: string;
  startsAt?: string;
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string | null;
  clientMessage?: string | null;
  adminNote?: string | null;
  status?: BookingStatus;
};
```

Rules:

- If service or start time changes, recompute `endsAt`.
- If service or time changes, run overlap validation.
- Exclude the booking being edited from conflict checks.
- Send update email to client when email exists and appointment details changed.

### Cancel Booking

Input:

```ts
type CancelBookingInput = {
  id: string;
  reason?: string;
};
```

Rules:

- Set status to `CANCELLED`.
- Set `cancelledAt`.
- Cancelled bookings no longer block availability.
- Send cancellation email to client when email exists.

### Manage Services

Create/update fields:

- `name`.
- `description`.
- `durationMinutes`.
- `priceCents`.
- `isActive`.
- `displayOrder`.

Rules:

- Duration must be positive.
- Price must be zero or positive.
- Prefer deactivation over deletion.

### Manage Working Hours

Input:

```ts
type WorkingHourInput = {
  weekday: number;
  startMinutes: number;
  endMinutes: number;
  isActive: boolean;
};
```

Rules:

- Reject invalid minute ranges.
- Reject overlapping active intervals for the same weekday.

### Manage Blocked Times

Input:

```ts
type BlockedTimeInput = {
  startsAt: string;
  endsAt: string;
  reason?: string;
};
```

Rules:

- Reject invalid ranges.
- Blocked times remove overlapping slots.
- Existing bookings are not automatically cancelled when a block is added. Show an admin warning if a block overlaps existing bookings.

## Error Handling

Use predictable error codes for UI handling. Show Polish user-facing messages.

Example messages:

- `VALIDATION_ERROR`: "Sprawdz poprawność danych."
- `SLOT_UNAVAILABLE`: "Ten termin jest juz niedostepny. Wybierz inna godzine."
- `SERVER_ERROR`: "Nie udalo sie zapisac rezerwacji. Sprobuj ponownie."
