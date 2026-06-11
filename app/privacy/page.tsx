import PublicFooter from "@/components/public/PublicFooter";
import PublicHeader from "@/components/public/PublicHeader";

export default function PrivacyPage() {
  return (
    <main className="studio-page">
      <PublicHeader />
      <section className="studio-shell py-12 sm:py-16">
        <div className="max-w-3xl">
          <p className="studio-eyebrow">Prywatność</p>
          <h1 className="studio-heading mt-2 text-4xl sm:text-5xl">Polityka prywatności</h1>
          <p className="studio-copy mt-4 text-base">
            Ta strona opisuje podstawowe zasady przetwarzania danych podawanych podczas rezerwacji wizyty u Justyny.
          </p>
        </div>

        <div className="mt-8 grid gap-4">
          <section className="studio-card p-6">
            <h2 className="studio-heading text-2xl">Jakie dane są zbierane?</h2>
            <p className="studio-copy mt-3">
              Formularz rezerwacji może zapisać imię i nazwisko, numer telefonu, opcjonalny adres email, wiadomość dotyczącą
              oczekiwanego efektu koloryzacji oraz opcjonalne linki do zdjęć obecnych włosów i inspiracji.
            </p>
          </section>

          <section className="studio-card p-6">
            <h2 className="studio-heading text-2xl">W jakim celu?</h2>
            <p className="studio-copy mt-3">
              Dane są używane wyłącznie do obsługi rezerwacji, kontaktu w sprawie terminu oraz doprecyzowania szczegółów
              koloryzacji. Nie są sprzedawane ani udostępniane w celach marketingowych.
            </p>
          </section>

          <section className="studio-card p-6">
            <h2 className="studio-heading text-2xl">Kto ma dostęp?</h2>
            <p className="studio-copy mt-3">
              Dostęp do danych ma Justyna w prywatnym panelu administracyjnym zabezpieczonym logowaniem. Dane technicznie
              przechowywane są w bazie danych aplikacji oraz mogą być przetwarzane przez dostawców hostingu i poczty email.
            </p>
          </section>

          <section className="studio-card p-6">
            <h2 className="studio-heading text-2xl">Jak długo?</h2>
            <p className="studio-copy mt-3">
              Dane rezerwacji są przechowywane tak długo, jak jest to potrzebne do organizacji wizyt, historii kontaktu i
              pracy salonu. Możesz poprosić o usunięcie lub poprawienie swoich danych, kontaktując się bezpośrednio z Justyną.
            </p>
          </section>

          <section className="studio-card p-6">
            <h2 className="studio-heading text-2xl">Kontakt</h2>
            <p className="studio-copy mt-3">
              W sprawach dotyczących prywatności skontaktuj się z Justyną telefonicznie, przez Instagram albo bezpośrednio w
              salonie. Dane kontaktowe znajdują się w sekcji kontaktu na stronie głównej.
            </p>
          </section>
        </div>
      </section>
      <PublicFooter />
    </main>
  );
}
