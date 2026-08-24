"use client";

import { useMemo, useState } from "react";

type FormLine = { accountId: string; debitMinor: number; creditMinor: number };
type AccountOption = { id: string; label: string };
type FiscalYearOption = { id: string; name: string };

export function calculateBookingDifference(lines: readonly FormLine[]) {
  return lines.reduce((difference, line) => difference + line.debitMinor - line.creditMinor, 0);
}

export function BookingForm({ accounts, fiscalYears }: { accounts: readonly AccountOption[]; fiscalYears: readonly FiscalYearOption[] }) {
  const initialAccount = accounts[0]?.id ?? "";
  const [fiscalYearId, setFiscalYearId] = useState(fiscalYears[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");
  const [lines, setLines] = useState<FormLine[]>([{ accountId: initialAccount, debitMinor: 0, creditMinor: 0 }, { accountId: accounts[1]?.id ?? initialAccount, debitMinor: 0, creditMinor: 0 }]);
  const [message, setMessage] = useState<string>();
  const [saving, setSaving] = useState(false);
  const difference = useMemo(() => calculateBookingDifference(lines), [lines]);
  const ready = Boolean(fiscalYearId && description.trim() && date && lines.every((line) => line.accountId && (line.debitMinor > 0 || line.creditMinor > 0)) && difference === 0);

  function updateLine(index: number, changes: Partial<FormLine>) { setLines((current) => current.map((line, lineIndex) => lineIndex === index ? { ...line, ...changes } : line)); }
  function toMinor(value: string) { return Math.max(0, Math.round((Number(value) || 0) * 100)); }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setSaving(true); setMessage(undefined);
    try {
      const draft = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ fiscalYearId, bookedOn: date, description, reference: reference || null, lines }) });
      const draftBody = await draft.json() as { id?: string; message?: string };
      if (!draft.ok || !draftBody.id) throw new Error(draftBody.message ?? "Entwurf konnte nicht gespeichert werden");
      const posted = await fetch(`/api/bookings/${draftBody.id}/finalize`, { method: "POST" });
      const postedBody = await posted.json() as { message?: string };
      if (!posted.ok) throw new Error(postedBody.message ?? "Buchung konnte nicht finalisiert werden");
      window.location.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Buchung konnte nicht gespeichert werden"); }
    finally { setSaving(false); }
  }

  return <form className="mt-6 space-y-4 rounded-2xl border bg-white p-5" onSubmit={submit}>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Neue manuelle Buchung</h2><p className="mt-1 text-sm text-slate-600">Jede Buchung wird doppelt geführt und erst bei Saldo 0.00 CHF definitiv gebucht.</p></div><p className={`rounded-lg px-3 py-2 text-sm font-semibold ${difference === 0 ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>Differenz: {(difference / 100).toLocaleString("de-CH", { style: "currency", currency: "CHF" })}</p></div>
    <div className="grid gap-3 md:grid-cols-3"><label className="text-sm font-medium">Geschäftsjahr<select required value={fiscalYearId} onChange={(event) => setFiscalYearId(event.target.value)} className="mt-1 block w-full rounded-lg border px-3 py-2"><option value="">Geschäftsjahr wählen</option>{fiscalYears.map((year) => <option key={year.id} value={year.id}>{year.name}</option>)}</select></label><label className="text-sm font-medium">Datum<input required value={date} onChange={(event) => setDate(event.target.value)} type="date" className="mt-1 block w-full rounded-lg border px-3 py-2" /></label><label className="text-sm font-medium">Buchungstext<input required value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 block w-full rounded-lg border px-3 py-2" placeholder="z. B. Bankspesen August" /></label><label className="text-sm font-medium md:col-span-3">Belegreferenz (optional)<input value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1 block w-full rounded-lg border px-3 py-2" placeholder="WBS- oder Bankreferenz" /></label></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-slate-500"><tr><th className="py-2">Konto</th><th className="py-2">Soll</th><th className="py-2">Haben</th><th /></tr></thead><tbody>{lines.map((line, index) => <tr className="border-t" key={index}><td className="py-2 pr-3"><select aria-label={`Konto Zeile ${index + 1}`} value={line.accountId} onChange={(event) => updateLine(index, { accountId: event.target.value })} className="w-full rounded-lg border px-3 py-2"><option value="">Konto wählen</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.label}</option>)}</select></td><td className="py-2 pr-3"><input aria-label={`Soll Zeile ${index + 1}`} value={line.debitMinor ? (line.debitMinor / 100).toFixed(2) : ""} onChange={(event) => updateLine(index, { debitMinor: toMinor(event.target.value), creditMinor: 0 })} inputMode="decimal" className="w-full rounded-lg border px-3 py-2" placeholder="0.00" /></td><td className="py-2 pr-3"><input aria-label={`Haben Zeile ${index + 1}`} value={line.creditMinor ? (line.creditMinor / 100).toFixed(2) : ""} onChange={(event) => updateLine(index, { creditMinor: toMinor(event.target.value), debitMinor: 0 })} inputMode="decimal" className="w-full rounded-lg border px-3 py-2" placeholder="0.00" /></td><td className="py-2"><button type="button" onClick={() => setLines((current) => current.length > 2 ? current.filter((_, lineIndex) => lineIndex !== index) : current)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100" aria-label={`Zeile ${index + 1} entfernen`}>×</button></td></tr>)}</tbody></table></div>
    <div className="flex flex-wrap gap-3"><button type="button" onClick={() => setLines((current) => [...current, { accountId: initialAccount, debitMinor: 0, creditMinor: 0 }])} className="rounded-lg border px-3 py-2 text-sm font-semibold">Zeile hinzufügen</button><button disabled={!ready || saving || accounts.length < 2 || fiscalYears.length === 0} className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Buchung wird gespeichert …" : "Definitiv buchen"}</button></div>
    {(accounts.length < 2 || fiscalYears.length === 0) && <p className="text-sm text-amber-800">Lege zuerst mindestens zwei aktive Konten und ein offenes Geschäftsjahr im Setup an.</p>}{message && <p role="alert" className="text-sm text-rose-800">{message}</p>}
  </form>;
}
