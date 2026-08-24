# Mehrmandanten-Kern Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mandanten, Rollen, Pakete, Setup-Sperre und zustimmungsbasierte Developer-Support-Sitzungen einführen.

**Architecture:** Jede fachliche Tabelle trägt `tenant_id`; jede Route ermittelt zuerst die Identität und überprüft die Mandantenmitgliedschaft. Developer ist eine globale Rolle; Buchhaltungszugriff wird nur durch aktive Support-Sitzungen ergänzt. WBS-Belege bleiben extern bei WBS.

**Tech Stack:** Next/Vinext, TypeScript, Cloudflare D1, Drizzle ORM, Vitest.

**Spec:** `docs/superpowers/specs/2026-08-24-multitenant-monesuite-design.md`

## Global Constraints

- Keine dauerhaften WBS-Dokumentkopien oder PDFs speichern.
- WBS-Schreiboperationen nur nach expliziter Admin-Bestätigung.
- MWST standardmässig pro Mandant deaktiviert.
- Jede privilegierte Änderung revisionssicher auditieren.
- Keine Beispielbuchungen erzeugen.

---

### Task 1: Mandanten- und Mitgliedschaftsschema

**Files:** Create `tests/tenant-policy.test.ts`, `src/server/tenant-policy.ts`; modify `db/schema.ts`; create `drizzle/0003_multitenant_core.sql`.

- [ ] Write a failing test for `assertTenantMember("u1", [{ userId: "u1", tenantId: "t1", role: "admin", enabled: true }], "t1")` and a failing disabled-member test.
- [ ] Run `pnpm test -- tests/tenant-policy.test.ts`; expect missing-module failure.
- [ ] Add `tenants`, `tenant_memberships`, `tenant_packages`, `support_sessions` tables. Include `tenant_id`, timestamps, enabled flags and unique constraints.
- [ ] Implement `assertTenantMember(userId, memberships, tenantId)` and `assertTenantAdmin(...)`; throw `Unauthenticated`, `Forbidden`, or `Tenant setup incomplete`.
- [ ] Run the focused test, then `pnpm test`.
- [ ] Commit with `feat: add tenant membership policy`.

### Task 2: Tenant-scoped accounting records and Nemeda migration

**Files:** Modify `db/schema.ts`, `drizzle/0003_multitenant_core.sql`, `src/server/wbs-document-store.ts`; create `tests/tenant-document-scope.test.ts`.

- [ ] Write a failing test showing that a document lookup for `tenant-a` never returns a record with `tenantId: "tenant-b"`.
- [ ] Run the focused test; expect no tenant-scoped query helper.
- [ ] Add non-null `tenant_id` to accounting records, journal entries, audit events and settings. Create a `Nemeda` tenant and attach existing current data to it in the migration.
- [ ] Change persistence and dashboard queries to require `tenantId: string`, include `eq(table.tenantId, tenantId)` in every read/write, and preserve only accounting references/hashes.
- [ ] Run focused and full tests; build with `pnpm run build`.
- [ ] Commit with `feat: scope accounting data by tenant`.

### Task 3: Developer packages and feature gates

**Files:** Create `src/server/feature-gates.ts`, `tests/feature-gates.test.ts`, `app/api/developer/packages/route.ts`; modify `db/schema.ts`, migration.

- [ ] Write failing tests for `hasFeature(["bank_import"], "bank_import") === true` and for a missing feature returning false.
- [ ] Run focused test; expect missing module.
- [ ] Add `packages`, `package_features`, and tenant package assignment tables. Implement `hasFeature` and `requireFeature`.
- [ ] Make the Developer package route require global Developer role, validate feature keys, write audit events, and never expose WBS credentials.
- [ ] Run focused/full tests and build.
- [ ] Commit with `feat: add developer-managed feature packages`.

### Task 4: Setup gate and tenant settings

**Files:** Create `src/server/tenant-setup.ts`, `tests/tenant-setup.test.ts`, `app/api/setup/route.ts`; modify `app/page.tsx`.

- [ ] Write a failing test for `setupState({ wbsConnected: false, chartConfigured: true, vatConfigured: true })` returning `incomplete`.
- [ ] Run focused test; expect missing module.
- [ ] Implement setup state from tenant settings: WBS configured, chart configured, optional MWST setting. Keep WBS credentials server-only and encrypted; no browser response may include them.
- [ ] Block accounting routes until setup completion and render a setup-first screen for the tenant admin.
- [ ] Run focused/full tests and build.
- [ ] Commit with `feat: gate tenants behind accounting setup`.

### Task 5: Consent-based support sessions and audit

**Files:** Create `src/server/support-sessions.ts`, `tests/support-sessions.test.ts`, `app/api/support-sessions/route.ts`.

- [ ] Write failing tests for an active session, expiry after a supplied timestamp, and immediate revocation by the tenant admin.
- [ ] Run focused test; expect missing module.
- [ ] Implement `startSupportSession`, `extendSupportSession`, `endSupportSession`, and `assertDeveloperSupportAccess`. Store tenant-admin consent, optional expiry, actors and timestamps.
- [ ] Route all Developer tenant-data reads through `assertDeveloperSupportAccess`; audit start, extension, access and end events.
- [ ] Run focused/full tests, build, then live-test with the Nemeda tenant without exposing records.
- [ ] Commit with `feat: add consent-based developer support sessions`.

## Self-review

Coverage: Tasks 1–5 cover tenant isolation, roles, packages, setup, support access and auditing. WBS category mapping, Google identity and WBS-shop subscriptions are intentionally separate follow-up plans. No placeholders remain; all task interfaces are named and tested before implementation.
