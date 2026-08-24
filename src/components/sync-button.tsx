"use client";

import { useState } from "react";

export function formatSyncFailure(status: number, message: string) { return `Fehler ${status}: ${message}`; }
export function formatSyncSuccess(imported: number, skipped: number) { return `Synchronisation abgeschlossen: ${imported} neue WBS-Dokumente, ${skipped} unverändert.`; }

export function SyncButton() {
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [working, setWorking] = useState(false);
  async function synchronize() { setWorking(true); setFeedback(null); try { const response = await fetch("/api/sync", { method: "POST" }); const body = await response.json() as { message?: string; importedSourceDocuments?: number; skippedSourceDocuments?: number }; setFeedback(response.ok ? { kind: "success", text: formatSyncSuccess(body.importedSourceDocuments ?? 0, body.skippedSourceDocuments ?? 0) } : { kind: "error", text: formatSyncFailure(response.status, body.message ?? "Unbekannter Fehler") }); } catch { setFeedback({ kind: "error", text: "Fehler 0: Netzwerkverbindung zur Synchronisation fehlgeschlagen." }); } finally { setWorking(false); } }
  return <><button type="button" onClick={synchronize} disabled={working} className="mt-5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-60">{working ? "Synchronisation läuft …" : "Synchronisation starten"}</button>{feedback && <div role="alert" className={`mt-4 rounded-lg border px-4 py-3 text-sm ${feedback.kind === "error" ? "border-rose-300 bg-rose-50 text-rose-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`}><div className="flex justify-between gap-4"><span>{feedback.text}</span><button aria-label="Meldung schliessen" onClick={() => setFeedback(null)}>×</button></div></div>}</>;
}
