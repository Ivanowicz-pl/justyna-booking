# UI/UX Guidelines

## Design Direction

The app should feel like an elegant, private hair colorist booking experience for Justyna. It should be refined, soft, and trustworthy without becoming decorative or heavy.

Use a mobile-first design. Most clients will book from a phone.

## Language

All visible UI text must be Polish.

Examples:

- "Umow wizyte"
- "Wybierz usluge"
- "Cena od"
- "Wymaga konsultacji"
- "Napisz / zadzwoń w sprawie konsultacji"
- "Wybierz termin"
- "Dostepne godziny"
- "Twoje dane"
- "Potwierdz rezerwacje"
- "Termin zostal zarezerwowany"
- "Ten termin jest juz niedostepny. Wybierz inna godzine."

Use Polish diacritics in UI text when editing actual app files unless there is a technical reason not to.

## Visual Style

Recommended feel:

- Elegant beauty salon.
- Clean, warm, calm.
- Premium but not flashy.
- Soft contrast.
- Generous touch targets.
- Clear typography.

Suggested palette direction:

- Warm off-white backgrounds.
- Muted blush, rose, mauve, or champagne accents.
- Deep neutral text.
- Subtle borders.
- Avoid loud gradients and saturated colors.

Do not create a one-note interface dominated by a single color. The admin panel can be more restrained and utilitarian than the public pages.

## Layout

### Public Site

- Mobile-first single-column flow.
- Clear primary action above the fold.
- Services should be easy to compare.
- Booking form should use progressive steps or clearly separated sections.
- Avoid dense text.
- Avoid marketing-site bloat.

### Booking Flow

The booking flow should feel linear and safe:

1. Service.
2. Date.
3. Time.
4. Client details.
5. Confirmation.

Requirements:

- Show selected service, duration, and price while booking.
- Show price as "Cena od".
- Ask clients to briefly describe the desired color effect.
- Provide safe placeholder fields for current hair and inspiration image URLs until real upload exists.
- Show selected date and time before submission.
- Disable unavailable dates/times.
- Show loading states for slot fetching and submission.
- Show clear inline validation.
- Show a friendly conflict message if the slot becomes unavailable.

## Admin UX

Admin pages should be calm and operational:

- Upcoming bookings first.
- Clear date grouping.
- Status badges.
- Fast actions.
- Minimal decorative styling.
- Tables are acceptable on desktop.
- Use stacked cards/lists on mobile.

Admin status labels in Polish:

- "Oczekuje"
- "Potwierdzona"
- "Anulowana"
- "Zakonczona"
- "Nieobecnosc"

## Accessibility

- Use semantic HTML.
- Forms must have labels.
- Buttons must have clear accessible names.
- Maintain visible focus states.
- Do not rely on color alone for status.
- Use sufficient contrast.
- Touch targets should be at least 44px high where practical.

## Components

Suggested reusable components:

- `Button`
- `Input`
- `Textarea`
- `Select`
- `Checkbox`
- `DatePicker`
- `TimeSlotGrid`
- `ServiceCard`
- `BookingSummary`
- `StatusBadge`
- `AdminPageHeader`
- `EmptyState`
- `ConfirmDialog`

Keep components simple. Avoid adding a large component framework unless explicitly approved.

## Loading and Empty States

Use short Polish messages:

- "Ladowanie..."
- "Brak dostepnych godzin w tym dniu."
- "Nie znaleziono rezerwacji."
- "Nie udalo sie zapisac zmian. Sprobuj ponownie."

## PWA UX

- App name should clearly reference Justyna and booking.
- Use theme colors that match the public UI.
- Offline fallback should explain in Polish that booking requires internet connection.
