import Link from "next/link";

export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#eaded0] bg-[#fbf6ee]/88 backdrop-blur-xl">
      <div className="studio-shell flex items-center justify-between py-4">
        <Link className="text-base font-semibold tracking-[0.16em] text-[#332b27]" href="/">
          Justyna
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link className="hidden rounded-full px-3 py-2 text-[#6f625b] hover:text-[#332b27] sm:inline-flex" href="/services">
            Usługi
          </Link>
          <Link className="hidden rounded-full px-3 py-2 text-[#6f625b] hover:text-[#332b27] sm:inline-flex" href="/#kontakt">
            Kontakt
          </Link>
          <Link className="studio-button-primary h-11 px-5" href="/booking">
            Umów wizytę
          </Link>
        </nav>
      </div>
    </header>
  );
}
