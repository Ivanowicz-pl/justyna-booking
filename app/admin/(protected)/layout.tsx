import Link from "next/link";

import { requireAdmin } from "@/lib/auth";

import { logoutAction } from "../actions";

const navItems = [
  { href: "/admin", label: "Pulpit" },
  { href: "/admin/bookings", label: "Rezerwacje" },
  { href: "/admin/services", label: "Usługi" },
  { href: "/admin/schedule", label: "Godziny" },
  { href: "/admin/blocked", label: "Blokady" },
];

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="studio-admin-bg">
      <header className="sticky top-0 z-20 border-b border-[#eaded0] bg-[#fbf6ee]/90 backdrop-blur-xl">
        <div className="studio-shell flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="studio-eyebrow">Panel Justyny</p>
            <p className="font-semibold text-[#332b27]">{admin.name ?? admin.email}</p>
          </div>
          <nav className="-mx-1 flex flex-wrap gap-2 px-1 text-sm">
            {navItems.map((item) => (
              <Link
                className="rounded-full border border-[#d8c5aa] bg-[#fffdf8]/85 px-4 py-2 font-semibold text-[#5a4538] hover:border-[#b8965e]"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
            <form action={logoutAction}>
              <button className="rounded-full border border-[#d8c5aa] bg-[#f5eadc] px-4 py-2 font-semibold text-[#5a4538] hover:border-[#b8965e]">
                Wyloguj
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="studio-shell py-8">{children}</main>
    </div>
  );
}
