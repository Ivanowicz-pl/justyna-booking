import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="studio-shell grid gap-10 py-10 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
      <div className="space-y-7">
        <p className="studio-eyebrow">Hair colorist</p>
        <div className="space-y-4">
          <h1 className="studio-heading max-w-2xl text-4xl sm:text-6xl">
            Koloryzacja włosów dopasowana do Ciebie
          </h1>
          <p className="studio-copy max-w-xl text-base sm:text-lg">
            Umów wizytę u Justyny — koloryzacja, tonowanie, pielęgnacja i metamorfozy włosów.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link className="studio-button-primary" href="/booking">
            Umów wizytę
          </Link>
          <Link className="studio-button-secondary" href="/services">
            Zobacz usługi
          </Link>
        </div>
      </div>

      <div className="studio-card relative overflow-hidden p-2">
        <Image
          alt="Eleganckie stanowisko kolorysty włosów"
          className="aspect-[4/5] h-full w-full rounded-[1rem] object-cover sm:aspect-[5/4]"
          height={1200}
          priority
          src="/images/justyna-hero.png"
          width={1600}
        />
        <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/70 bg-[#fffdf8]/86 p-4 shadow-[0_16px_40px_rgba(58,48,43,0.12)] backdrop-blur">
          <p className="text-sm font-semibold text-[#332b27]">Spokojna konsultacja koloru</p>
          <p className="mt-1 text-sm leading-6 text-[#6f625b]">
            Plan usługi dobierany jest do kondycji włosów i oczekiwanego efektu.
          </p>
        </div>
      </div>
    </section>
  );
}
