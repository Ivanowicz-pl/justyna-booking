import { loginAction } from "../actions";

export default async function AdminLoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const hasError = searchParams.error === "1";
  const hasServerError = searchParams.error === "server";

  return (
    <main className="studio-page flex items-center px-4 py-12">
      <section className="studio-card mx-auto w-full max-w-sm p-7">
        <div className="mb-7">
          <p className="studio-eyebrow">Panel Justyny</p>
          <h1 className="studio-heading mt-2 text-3xl">Logowanie</h1>
          <p className="studio-copy mt-2 text-sm">Prywatny dostęp do rezerwacji i grafiku studia.</p>
        </div>
        {hasError ? (
          <p className="mb-4 rounded-2xl border border-[#e7b8ad] bg-[#fff4f1] px-4 py-3 text-sm text-[#9b3f31]">
            Nieprawidłowy email lub hasło.
          </p>
        ) : null}
        {hasServerError ? (
          <p className="mb-4 rounded-2xl border border-[#e7b8ad] bg-[#fff4f1] px-4 py-3 text-sm leading-6 text-[#9b3f31]">
            Nie udało się połączyć z bazą danych. Sprawdź konfigurację i spróbuj ponownie.
          </p>
        ) : null}
        <form action={loginAction} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Email</span>
            <input
              className="studio-input"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#4b3d35]">Hasło</span>
            <input
              className="studio-input"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="studio-button-primary w-full" type="submit">
            Zaloguj
          </button>
        </form>
      </section>
    </main>
  );
}
