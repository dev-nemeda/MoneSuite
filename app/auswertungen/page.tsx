import { AppNavigation } from "@/src/components/app-navigation";

const reports = ["Buchungsjournal", "Bilanz", "Erfolgsrechnung", "Einnahmen & Ausgaben"];

export default function ReportsPage() {
  return <main className="min-h-screen bg-slate-50 p-6 text-slate-950"><div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[220px_1fr]"><AppNavigation activeHref="/auswertungen" /><section><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">Reporting</p><h1 className="mt-2 text-3xl font-semibold">Auswertungen</h1><p className="mt-2 max-w-2xl text-slate-600">Erstelle Auswertungen für einen gewählten Zeitraum, sobald Buchungen vorhanden sind.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{reports.map((report) => <article className="rounded-2xl border bg-white p-6" key={report}><h2 className="font-semibold">{report}</h2><p className="mt-2 text-sm leading-6 text-slate-600">Noch keine Daten verfügbar. Nach der Buchungszuordnung kannst du diese Auswertung erstellen und exportieren.</p></article>)}</div></section></div></main>;
}
