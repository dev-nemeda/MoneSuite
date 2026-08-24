import type { ReactNode } from "react";

export const navigationItems = [
  { label: "Dashboard", href: "/" },
  { label: "Belege & Buchungen", href: "/belege-buchungen" },
  { label: "Bank & Kasse", href: "/bank-kasse" },
  { label: "Offene Posten", href: "/offene-posten" },
  { label: "Kontenplan", href: "/kontenplan" },
  { label: "Auswertungen", href: "/auswertungen" },
  { label: "Einstellungen", href: "/einstellungen" },
] as const;

export function AppNavigation({ activeHref }: { activeHref: string }) {
  return (
    <aside className="rounded-2xl border bg-white p-3">
      <nav aria-label="Buchhaltungsbereiche" className="space-y-1">
        {navigationItems.map((item) => (
          <a
            aria-current={item.href === activeHref ? "page" : undefined}
            className={`block w-full rounded-lg px-3 py-2 text-sm ${item.href === activeHref ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export function AppSection({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-slate-50 p-6 text-slate-950"><div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[220px_1fr]">{children}</div></main>;
}
