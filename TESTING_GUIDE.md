# Instrukcja testowania dla Justyny

To jest krótka instrukcja pierwszego testu aplikacji przed pokazaniem jej prawdziwym klientkom.

## Linki do sprawdzenia

- Strona główna: http://localhost:3000/
- Rezerwacja online: http://localhost:3000/booking
- Logowanie do panelu: http://localhost:3000/admin/login

Po wdrożeniu na produkcję zamień `localhost:3000` na właściwy adres strony.

## Logowanie do panelu

1. Wejdź na `/admin/login`.
2. Wpisz email administratora.
3. Wpisz hasło administratora.
4. Po zalogowaniu sprawdź zakładki: Rezerwacje, Usługi, Godziny, Blokady.

Na lokalnym środowisku testowym używane są dane z pliku `.env`. Przed prawdziwym testem produkcyjnym hasło powinno być ustawione indywidualnie i bezpiecznie.

## Scenariusze testowe

### 1. Utworzenie rezerwacji jako klientka

1. Wejdź na `/booking`.
2. Wybierz usługę dostępną online.
3. Wybierz datę i godzinę.
4. Wpisz imię, telefon, opcjonalnie email i wiadomość.
5. Zaznacz zgodę na kontakt telefoniczny.
6. Potwierdź rezerwację.
7. Sprawdź, czy pojawia się strona sukcesu.
8. Sprawdź w panelu admina, czy rezerwacja jest widoczna.

### 2. Anulowanie rezerwacji w panelu

1. Wejdź do `/admin/bookings`.
2. Znajdź testową rezerwację.
3. Zmień status na anulowaną albo użyj przycisku anulowania, jeśli jest dostępny.
4. Sprawdź, czy status został zapisany.
5. Sprawdź, czy anulowany termin nie blokuje już dostępności.

### 3. Utworzenie rezerwacji ręcznej

1. Wejdź do `/admin/bookings`.
2. Użyj formularza dodania rezerwacji ręcznej.
3. Wybierz usługę, datę, godzinę i wpisz dane klientki.
4. Zapisz.
5. Sprawdź, czy rezerwacja pojawiła się na liście.

### 4. Edycja usługi

1. Wejdź do `/admin/services`.
2. Zmień nazwę, opis, czas trwania, bufor lub cenę od.
3. Zapisz.
4. Sprawdź na `/services`, czy zmiana wygląda dobrze publicznie.

### 5. Dezaktywacja usługi

1. Wejdź do `/admin/services`.
2. Odznacz aktywność przy wybranej usłudze.
3. Zapisz.
4. Sprawdź, czy usługa nie pokazuje się na stronie publicznej.

### 6. Zmiana godzin pracy

1. Wejdź do `/admin/schedule`.
2. Zmień godziny pracy dla wybranego dnia.
3. Zapisz.
4. Wejdź na `/booking` i sprawdź, czy dostępne godziny odpowiadają zmianie.

### 7. Zablokowanie całego dnia

1. Wejdź do `/admin/blocked`.
2. Dodaj blokadę całodniową.
3. Zapisz.
4. Wejdź na `/booking` i sprawdź, czy tego dnia nie ma wolnych terminów.

### 8. Zablokowanie kilku godzin

1. Wejdź do `/admin/blocked`.
2. Dodaj blokadę części dnia, na przykład 12:00-15:00.
3. Zapisz.
4. Wejdź na `/booking` i sprawdź, czy terminy nachodzące na blokadę zniknęły.

### 9. Sprawdzenie usługi wymagającej konsultacji

1. Wejdź na `/services` albo `/booking`.
2. Znajdź usługę oznaczoną jako wymagającą konsultacji.
3. Sprawdź, czy nie da się jej zarezerwować bezpośrednio.
4. Sprawdź, czy widoczny jest komunikat lub CTA do kontaktu.

### 10. Test widoku mobilnego

1. Otwórz stronę na telefonie albo w wąskim widoku przeglądarki.
2. Sprawdź stronę główną, listę usług, rezerwację i panel admina.
3. Zwróć uwagę na przyciski, odstępy, czytelność godzin i długość nazw usług.
4. Zapisz uwagi w `TEST_FEEDBACK.md`.
