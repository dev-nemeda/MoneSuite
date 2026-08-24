import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { accounts, auditEvents, fiscalYears, journalEntries, journalLines } from "@/db/schema";
import type { AuditEvent, BookingRepository, BookingStatus, StoredBooking } from "./booking-service";
import type { BookingLine } from "./accounting";

export class D1BookingRepository implements BookingRepository {
  async findFiscalYear(tenantId: string, fiscalYearId: string) {
    return (await getDb().select({ startsOn: fiscalYears.startsOn, endsOn: fiscalYears.endsOn, closedAt: fiscalYears.closedAt }).from(fiscalYears).where(and(eq(fiscalYears.id, fiscalYearId), eq(fiscalYears.tenantId, tenantId))).limit(1))[0] ?? null;
  }

  async activeAccountCount(tenantId: string, accountIds: readonly string[]) {
    if (!accountIds.length) return 0;
    return (await getDb().select({ id: accounts.id }).from(accounts).where(and(eq(accounts.tenantId, tenantId), eq(accounts.active, true), inArray(accounts.id, [...accountIds])))).length;
  }

  async insert(entry: StoredBooking, lines: readonly BookingLine[], event: AuditEvent) {
    const db = getDb();
    await db.batch([
      db.insert(journalEntries).values({ id: entry.id, tenantId: entry.tenantId, fiscalYearId: entry.fiscalYearId, bookedOn: entry.bookedOn, description: entry.description, reference: entry.reference ?? null, status: entry.status, createdBy: entry.createdBy, createdAt: entry.createdAt, postedAt: entry.postedAt, reversalOfId: entry.reversalOfId }),
      db.insert(journalLines).values(lines.map((line) => ({ id: crypto.randomUUID(), entryId: entry.id, accountId: line.accountId, debitMinor: line.debitMinor, creditMinor: line.creditMinor }))),
      db.insert(auditEvents).values({ id: crypto.randomUUID(), eventType: event.eventType, actorId: event.actorId, objectType: "booking", objectId: event.objectId, payload: event.payload, occurredAt: event.occurredAt }),
    ]);
  }

  async find(tenantId: string, id: string): Promise<StoredBooking | null> {
    const entry = (await getDb().select().from(journalEntries).where(and(eq(journalEntries.id, id), eq(journalEntries.tenantId, tenantId))).limit(1))[0];
    if (!entry) return null;
    const lines = await getDb().select({ accountId: journalLines.accountId, debitMinor: journalLines.debitMinor, creditMinor: journalLines.creditMinor }).from(journalLines).where(eq(journalLines.entryId, id));
    return { id: entry.id, tenantId: entry.tenantId, fiscalYearId: entry.fiscalYearId, bookedOn: entry.bookedOn, description: entry.description, reference: entry.reference, status: entry.status as BookingStatus, createdBy: entry.createdBy, createdAt: entry.createdAt, postedAt: entry.postedAt, reversalOfId: entry.reversalOfId, lines };
  }

  async updateStatus(tenantId: string, id: string, status: BookingStatus, postedAt: string | null, event: AuditEvent) {
    const db = getDb();
    await db.batch([
      db.update(journalEntries).set({ status, postedAt }).where(and(eq(journalEntries.id, id), eq(journalEntries.tenantId, tenantId))),
      db.insert(auditEvents).values({ id: crypto.randomUUID(), eventType: event.eventType, actorId: event.actorId, objectType: "booking", objectId: event.objectId, payload: event.payload, occurredAt: event.occurredAt }),
    ]);
  }

  async list(tenantId: string) {
    return getDb().select({ id: journalEntries.id, bookedOn: journalEntries.bookedOn, description: journalEntries.description, reference: journalEntries.reference, status: journalEntries.status, postedAt: journalEntries.postedAt, reversalOfId: journalEntries.reversalOfId }).from(journalEntries).where(eq(journalEntries.tenantId, tenantId)).orderBy(journalEntries.bookedOn);
  }
}
