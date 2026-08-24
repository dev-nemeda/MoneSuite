import { AppNavigation } from "@/src/components/app-navigation";

export default function CashPage() {
  return <main className="min-h-screen bg-slate-50 p-6 text-slate-950"><div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[220px_1fr]"><AppNavigation activeHref="/bank-kasse" /><section><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">Liquidität</p><h1 className="mt-2 text-3xl font-semibold">Bank & Kasse</h1><p className="mt-2 max-w-2xl text-slate-600">Importierte Bank- und Kassenbewegungen werden hier abgeglichen und Buchungen zugeordnet.</p><div className="mt-6 rounded-2xl border bg-white p-6"><h2 className="text-lg font-semibold">Bewegungen</h2><p className="mt-2 text-sm leading-6 text-slate-600">Noch keine Bank- oder Kassenbewegungen importiert. Nach einem angebundenen Import erscheinen sie hier zur Zuordnung.</p></div></section></div></main>;
}
