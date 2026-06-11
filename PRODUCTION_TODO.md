# Lista przed produkcją

Przed pokazaniem strony prawdziwym klientkom:

- Ustawić prawdziwy `DATABASE_URL`.
- Ustawić `RESEND_API_KEY`.
- Ustawić zweryfikowany `FROM_EMAIL`.
- Ustawić właściwy `ADMIN_EMAIL`.
- Ustawić mocny `SESSION_SECRET`.
- Usunąć demo rezerwacje z bazy produkcyjnej.
- Utworzyć prawdziwe konto administratora.
- Sprawdzić treść strony `/privacy`.
- Przetestować dostarczanie emaili.
- Przetestować pełną rezerwację na telefonie.
- Wygenerować kod QR, gdy znany będzie finalny adres strony.
