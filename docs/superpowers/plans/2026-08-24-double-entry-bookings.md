# Doppelte Buchungen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** MoneSuite verwaltet WBS-Buchungsvorschläge und manuelle, revisionsfähige doppelte Buchungen pro Mandant.

**Architecture:** Der serverseitige Buchungsservice validiert und persistiert Entwürfe sowie definitive Buchungssätze atomar in D1. Die Benutzeroberfläche erfasst Soll-/Haben-Zeilen, zeigt den laufenden Saldo und verwendet API-Routen, die Identität und Mandantenzugriff prüfen. Definitive Sätze bleiben unveränderlich; Korrekturen werden als verknüpfte Gegenbuchungen angelegt.

**Tech Stack:** TypeScript, React, Vinext, Cloudflare D1, Drizzle ORM, Vitest, Zod.

**Spec:** `docs/superpowers/specs/2026-08-24-double-entry-bookings-design.md`

## Global Constraints

- Beträge werden in ganzzahligen Rappen gespeichert und nie als Gleitkommazahlen gerechnet.
- Definitive Buchungen enthalten mindestens zwei Zeilen und haben exakt denselben Soll- und Haben-Gesamtbetrag.
- Entwürfe sind bearbeitbar; definitive Buchungen werden durch Gegenbuchungen korrigiert, nie überschrieben oder gelöscht.
- Jede finale Buchung und Korrektur schreibt atomar ein Audit-Ereignis.
- Jede Abfrage und Änderung ist auf den aktiven Mandanten begrenzt; WBS-Zugangsdaten bleiben serverseitig.
- Die Veröffentlichung enthält nur die für diese Funktion bestimmten Quelländerungen; bestehende uncommittete Arbeiten werden nicht in einen Release übernommen.

---

## File Structure

- `db/schema.ts` — Mandantenbezogene Buchungsfelder, Status und Eindeutigkeitsregeln.
- `drizzle/0005_double_entry_bookings.sql` — D1-Migration für das erweiterte Journal.
- `src/server/accounting.ts` — reine Invarianten für Zeilen, Statuswechsel und Gegenbuchungen.
- `src/server/booking-service.ts` — atomare D1-Persistenz für Entwürfe, Finalisierung, Journal und Korrekturen.
- `app/api/bookings/route.ts` — Liste und Erstellung von Entwürfen/manuellen Buchungen.
- `app/api/bookings/[id]/finalize/route.ts` — Finalisierung eines ausgeglichenen Entwurfs.
- `app/api/bookings/[id]/reverse/route.ts` — Korrektur durch Gegenbuchung.
- `src/components/booking-form.tsx` — zugängliche Erfassungsmaske mit Saldoanzeige.
- `app/belege-buchungen/page.tsx` — WBS-Belege, Buchungsjournal und Start der manuellen Erfassung.
- `tests/accounting.test.ts`, `tests/booking-service.test.ts`, `tests/booking-api.test.ts` — Invarianten, Persistenz und Schutz der API.

## Task 1: Mandantenfähiges Journalmodell und Buchungsinvarianten

**Files:**
- Modify: `db/schema.ts`, `src/server/accounting.ts`, `tests/accounting.test.ts`
- Create: `drizzle/0005_double_entry_bookings.sql`

**Interfaces:**
- Produces: `validateDraftLines(lines)`, `createReversalLines(lines)` und die Typen `BookingLine`, `BookingStatus`.

- [ ] **Step 1: Schreibe die fehlschlagenden Invariantentests.**

```ts
test("rejects a line that has debit and credit", () => {
  expect(() => validateDraftLines([{ accountId: "1000", debitMinor: 100, creditMinor: 100 }])).toThrow("both");
});

test("creates reversed lines for a posted booking", () => {
  expect(createReversalLines([{ accountId: "1000", debitMinor: 1250, creditMinor: 0 }]))
    .toEqual([{ accountId: "1000", debitMinor: 0, creditMinor: 1250 }]);
});
```

- [ ] **Step 2: Führe `pnpm test -- tests/accounting.test.ts` aus und bestätige den erwarteten Fehlschlag wegen fehlender Exporte.**
- [ ] **Step 3: Ergänze die minimalen Typen und Validierungen.**

```ts
export type BookingLine = Readonly<{ accountId: string; debitMinor: number; creditMinor: number }>;
export function validateDraftLines(lines: readonly BookingLine[]) {
  if (lines.length < 2) throw new Error("At least two lines are required");
  for (const line of lines) if (line.debitMinor < 0 || line.creditMinor < 0 || (line.debitMinor > 0 && line.creditMinor > 0)) throw new Error("A line cannot contain both debit and credit");
  assertBalanced(lines);
}
```

- [ ] **Step 4: Ergänze in `db/schema.ts` `tenantId`, `status`, `createdBy`, `postedAt` und eindeutige mandantenbezogene Konten; erstelle eine Migration, die diese Felder und Journalindizes anlegt.**
- [ ] **Step 5: Führe `pnpm test -- tests/accounting.test.ts`, `pnpm run db:generate` und `pnpm run build` aus.**
- [ ] **Step 6: Committe nur Schema-, Migrations-, Invarianten- und Testdateien mit `feat: add double-entry journal model`.**

## Task 2: Atomarer Buchungsservice für Entwurf, Finalisierung und Korrektur

**Files:**
- Create: `src/server/booking-service.ts`, `tests/booking-service.test.ts`
- Modify: `db/schema.ts`

**Interfaces:**
- Consumes: `BookingLine`, `validateDraftLines`, D1-Tabellen und `auditEvents`.
- Produces: `createBookingDraft(input)`, `finalizeBooking(id, actorId)`, `reverseBooking(id, actorId, reason)`.

- [ ] **Step 1: Schreibe fehlschlagende Tests gegen ein In-Memory-Repository für eine gespeicherte finale Buchung und eine auditierte Gegenbuchung.**

```ts
test("posts a balanced draft with an audit event", async () => {
  await service.createBookingDraft(draft);
  await service.finalizeBooking("draft-1", "admin-1");
  expect(repository.entries[0]).toMatchObject({ status: "posted", postedAt: expect.any(String) });
  expect(repository.audit[0]).toMatchObject({ eventType: "booking.posted", actorId: "admin-1" });
});
```

- [ ] **Step 2: Führe `pnpm test -- tests/booking-service.test.ts` aus und bestätige den erwarteten fehlenden Service.**
- [ ] **Step 3: Implementiere Repository-Port und Service.** Die Finalisierung prüft Mandant, offenes Geschäftsjahr, aktive Konten und Ausgleich, schreibt Status und Audit-Ereignis in einer D1-Batch-Transaktion. Die Korrektur liest nur finale Sätze, erzeugt umgekehrte Zeilen, speichert `reversalOfId` und protokolliert `booking.reversed`.
- [ ] **Step 4: Führe `pnpm test -- tests/booking-service.test.ts tests/accounting.test.ts` aus.**
- [ ] **Step 5: Committe Service und Tests mit `feat: add auditable booking service`.**

## Task 3: Geschützte Buchungs-API

**Files:**
- Create: `app/api/bookings/route.ts`, `app/api/bookings/[id]/finalize/route.ts`, `app/api/bookings/[id]/reverse/route.ts`, `tests/booking-api.test.ts`
- Modify: `src/server/authorization.ts`

**Interfaces:**
- Consumes: `BookingService`, `getChatGPTUser`, `assertTenantAdmin`.
- Produces: JSON-API für Journal, Entwurf, Finalisierung und Korrektur.

- [ ] **Step 1: Schreibe die fehlschlagenden API-Tests.**

```ts
test("rejects an unauthenticated booking request", async () => {
  const response = await POST(new Request("https://app.local/api/bookings", { method: "POST" }));
  expect(response.status).toBe(401);
});

test("returns validation details for an unbalanced manual booking", async () => {
  const response = await postAsAdmin({ lines: [{ accountId: "1000", debitMinor: 100, creditMinor: 0 }] });
  expect(response.status).toBe(400);
});
```

- [ ] **Step 2: Führe `pnpm test -- tests/booking-api.test.ts` aus und bestätige, dass die Routen fehlen.**
- [ ] **Step 3: Implementiere Zod-Schemas und Routen.** Die Routen leiten keine WBS-Tokens weiter, geben 401 ohne Identität, 403 ohne Mandanten-Adminrolle, 400 bei Validierung und 409 bei geschlossenem Jahr oder bereits finalem Satz zurück.
- [ ] **Step 4: Führe `pnpm test -- tests/booking-api.test.ts` aus.**
- [ ] **Step 5: Committe die Routen und Tests mit `feat: expose protected booking APIs`.**

## Task 4: Buchungsoberfläche und Journal

**Files:**
- Create: `src/components/booking-form.tsx`
- Modify: `app/belege-buchungen/page.tsx`, `src/components/app-navigation.tsx`
- Test: `tests/booking-form.test.ts`

**Interfaces:**
- Consumes: `POST /api/bookings`, `POST /api/bookings/:id/finalize`, `POST /api/bookings/:id/reverse`.
- Produces: Erfassung manueller Buchungen mit Saldoanzeige und Journalansicht.

- [ ] **Step 1: Schreibe einen fehlschlagenden Test für `calculateBookingDifference`, der 0 für Soll 1250/Haben 1250 und 1250 für einen fehlenden Habenbetrag erwartet.**
- [ ] **Step 2: Führe `pnpm test -- tests/booking-form.test.ts` aus und bestätige den fehlenden Export.**
- [ ] **Step 3: Implementiere `BookingForm`.** Sie beginnt mit zwei Zeilen, erlaubt Zeilen hinzuzufügen oder zu entfernen, zeigt den Differenzbetrag in CHF, deaktiviert „Definitiv buchen“ ausserhalb von 0.00 und macht Belegreferenz, Datum und Text zugänglich.
- [ ] **Step 4: Erweitere `app/belege-buchungen/page.tsx` um die Tabs „WBS-Belege“ und „Buchungsjournal“, eine Journal-Tabelle und Einträge für Entwurf, final und korrigiert.** Leere Zustände zeigen keine erfundenen Finanzbeträge.
- [ ] **Step 5: Führe `pnpm test -- tests/booking-form.test.ts` und `pnpm run build` aus.**
- [ ] **Step 6: Committe die Oberfläche und Tests mit `feat: add manual booking journal UI`.**

## Task 5: Vollständige Prüfung, Veröffentlichung und GitHub-Repository

**Files:**
- Modify: `README.md` mit Bedienung und Korrekturregel für manuelle Buchungen.

**Interfaces:**
- Consumes: geprüfter Arbeitsbaum und bestehendes Sites-Projekt `appgprj_6a8c52bc1b10819191d936ac725143d9`.
- Produces: veröffentlichte MoneSuite und ein privates oder öffentliches GitHub-Repository nach Nutzerentscheidung.

- [ ] **Step 1: Ergänze README um manuellen Buchungsentwurf, definitive Buchung, Korrektur durch Gegenbuchung und die Grenzen der WBS-Automation.**
- [ ] **Step 2: Führe `pnpm test`, `pnpm run build` und `git diff --check` aus.**
- [ ] **Step 3: Überprüfe die erzeugte D1-Migration auf die Journalfelder und Indizes.**
- [ ] **Step 4: Committe ausschliesslich die bestätigten Buchungskern-Dateien mit `feat: add double-entry bookings`.**
- [ ] **Step 5: Erstelle das GitHub-Repository im angemeldeten Nutzerkonto, pushe den validierten Commit und verwende keine Zugangsdaten in Dateien oder Git-Remote-URLs.**
- [ ] **Step 6: Speichere und veröffentliche die validierte Version im bestehenden MoneSuite-Sites-Projekt.**

## Plan Self-Review

- Das Datenmodell, die doppelten Buchungsinvarianten und mandantenbezogene Konten werden in Task 1 umgesetzt.
- Bearbeitbare Entwürfe, unveränderliche definitive Sätze, Gegenbuchungen und Auditspur werden in Task 2 umgesetzt.
- Authentifizierung, Autorisierung und sichere Fehlermeldungen werden in Task 3 umgesetzt.
- Die Erfassungsmaske, WBS-Belegansicht und das Journal werden in Task 4 umgesetzt.
- Dokumentation, vollständige Validierung, GitHub und Veröffentlichung sind in Task 5 abgedeckt.
- Die Schnittstellen `BookingLine`, `BookingService` und die drei API-Routen werden vor ihren Verbrauchern definiert.
