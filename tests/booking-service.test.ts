import { expect, test } from "vitest";
import { BookingService, type BookingRepository } from "../src/server/booking-service";

const input = { tenantId: "nemeda", fiscalYearId: "fy-2026", bookedOn: "2026-08-24", description: "Bankspesen", reference: "BANK-1", lines: [{ accountId: "bank", debitMinor: 0, creditMinor: 1250 }, { accountId: "expense", debitMinor: 1250, creditMinor: 0 }] };

function repository(): BookingRepository & { entries: Map<string, any>; audit: any[] } {
  const entries = new Map<string, any>();
  const audit: any[] = [];
  return {
    entries, audit,
    findFiscalYear: async () => ({ startsOn: "2026-01-01", endsOn: "2026-12-31", closedAt: null }),
    activeAccountCount: async () => 2,
    insert: async (entry, lines, event) => { entries.set(entry.id, { ...entry, lines }); audit.push(event); },
    find: async (_tenantId, id) => entries.get(id) ?? null,
    updateStatus: async (_tenantId, id, status, postedAt, event) => { const entry = entries.get(id); entries.set(id, { ...entry, status, postedAt }); audit.push(event); },
  };
}

test("posts a balanced manual booking and records an audit event", async () => {
  const store = repository();
  const service = new BookingService(store, () => "booking-1", () => "2026-08-24T10:00:00.000Z");
  await service.createDraft(input, "admin-1");
  await service.finalize("nemeda", "booking-1", "admin-1");
  expect(store.entries.get("booking-1")).toMatchObject({ status: "posted", postedAt: "2026-08-24T10:00:00.000Z" });
  expect(store.audit.map((event) => event.eventType)).toEqual(["booking.drafted", "booking.posted"]);
});

test("creates a linked opposite booking when correcting a posted entry", async () => {
  const store = repository();
  const ids = ["booking-1", "reversal-1"];
  const service = new BookingService(store, () => ids.shift()!, () => "2026-08-24T10:00:00.000Z");
  await service.createDraft(input, "admin-1");
  await service.finalize("nemeda", "booking-1", "admin-1");
  const reversal = await service.reverse("nemeda", "booking-1", "admin-1", "Korrektur");
  expect(reversal).toMatchObject({ id: "reversal-1", status: "posted", reversalOfId: "booking-1" });
  expect(store.entries.get("reversal-1").lines).toEqual([{ accountId: "bank", debitMinor: 1250, creditMinor: 0 }, { accountId: "expense", debitMinor: 0, creditMinor: 1250 }]);
});
