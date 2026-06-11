import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="border-t border-[#eaded0] bg-[#fffdf8]">
      <div className="studio-shell flex flex-col gap-4 py-10 text-sm text-[#6f625b] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold tracking-[0.14em] text-[#332b27]">Justyna</p>
          <p className="mt-1">Koloryzacja, tonowanie i pielęgnacja włosów.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="underline underline-offset-4" href="/services">
            Usługi
          </Link>
          <Link className="underline underline-offset-4" href="/booking">
            Rezerwacja
          </Link>
          <Link className="underline underline-offset-4" href="/#kontakt">
            Kontakt
          </Link>
          <Link className="underline underline-offset-4" href="/privacy">
            Prywatność
          </Link>
        </div>
      </div>
    </footer>
  );
}
