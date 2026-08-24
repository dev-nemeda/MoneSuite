import { createReversalLines, validateDraftLines, type BookingLine } from "./accounting";

export type BookingStatus = "draft" | "posted" | "reversed";
export type BookingInput = Readonly<{ tenantId: string; fiscalYearId: string; bookedOn: string; description: string; reference?: string | null; lines: readonly BookingLine[] }>;
export type StoredBooking = BookingInput & Readonly<{ id: string; status: BookingStatus; createdBy: string; createdAt: string; postedAt: string | null; reversalOfId: string | null }>;
export type AuditEvent = Readonly<{ eventType: string; actorId: string; objectId: string; payload: string; occurredAt: string }>;

export interface BookingRepository {
  findFiscalYear(tenantId: string, fiscalYearId: string): Promise<{ startsOn: string; endsOn: string; closedAt: string | null } | null>;
  activeAccountCount(tenantId: string, accountIds: readonly string[]): Promise<number>;
  insert(entry: StoredBooking, lines: readonly BookingLine[], event: AuditEvent): Promise<void>;
  find(tenantId: string, id: string): Promise<StoredBooking | null>;
  updateStatus(tenantId: string, id: string, status: BookingStatus, postedAt: string | null, event: AuditEvent): Promise<void>;
}

export class BookingService {
  constructor(private readonly repository: BookingRepository, private readonly makeId: () => string = () => crypto.randomUUID(), private readonly now: () => string = () => new Date().toISOString()) {}

  async createDraft(input: BookingInput, actorId: string): Promise<StoredBooking> {
    assertInputShape(input);
    await this.assertAccountsActive(input.tenantId, input.lines);
    const createdAt = this.now();
    const entry: StoredBooking = { ...input, id: this.makeId(), status: "draft", createdBy: actorId, createdAt, postedAt: null, reversalOfId: null };
    await this.repository.insert(entry, input.lines, audit("booking.drafted", actorId, entry.id, createdAt, { reference: input.reference ?? null }));
    return entry;
  }

  async finalize(tenantId: string, id: string, actorId: string): Promise<void> {
    const entry = await this.requireDraft(tenantId, id);
    validateDraftLines(entry.lines);
    await this.assertAccountsActive(tenantId, entry.lines);
    await this.assertOpenFiscalYear(tenantId, entry.fiscalYearId, entry.bookedOn);
    const postedAt = this.now();
    await this.repository.updateStatus(tenantId, id, "posted", postedAt, audit("booking.posted", actorId, id, postedAt, { reference: entry.reference ?? null }));
  }

  async reverse(tenantId: string, id: string, actorId: string, reason: string): Promise<StoredBooking> {
    if (!reason.trim()) throw new Error("A correction reason is required");
    const entry = await this.repository.find(tenantId, id);
    if (!entry || entry.status !== "posted") throw new Error("Only posted bookings can be reversed");
    await this.assertOpenFiscalYear(tenantId, entry.fiscalYearId, entry.bookedOn);
    const createdAt = this.now();
    const reversal: StoredBooking = { ...entry, id: this.makeId(), description: `Korrektur: ${reason.trim()}`, lines: createReversalLines(entry.lines), status: "posted", createdBy: actorId, createdAt, postedAt: createdAt, reversalOfId: entry.id };
    await this.repository.insert(reversal, reversal.lines, audit("booking.reversed", actorId, reversal.id, createdAt, { reversalOfId: entry.id, reason: reason.trim() }));
    await this.repository.updateStatus(tenantId, entry.id, "reversed", entry.postedAt, audit("booking.corrected", actorId, entry.id, createdAt, { reversalId: reversal.id }));
    return reversal;
  }

  private async requireDraft(tenantId: string, id: string): Promise<StoredBooking> {
    const entry = await this.repository.find(tenantId, id);
    if (!entry || entry.status !== "draft") throw new Error("Only drafts can be posted");
    return entry;
  }

  private async assertAccountsActive(tenantId: string, lines: readonly BookingLine[]) {
    const ids = [...new Set(lines.map((line) => line.accountId))];
    if (await this.repository.activeAccountCount(tenantId, ids) !== ids.length) throw new Error("An account is missing or inactive");
  }

  private async assertOpenFiscalYear(tenantId: string, fiscalYearId: string, bookedOn: string) {
    const year = await this.repository.findFiscalYear(tenantId, fiscalYearId);
    if (!year || year.closedAt || bookedOn < year.startsOn || bookedOn > year.endsOn) throw new Error("The fiscal year is closed or does not include the booking date");
  }
}

function assertInputShape(input: BookingInput) {
  if (!input.tenantId.trim() || !input.fiscalYearId.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(input.bookedOn) || !input.description.trim()) throw new Error("Booking fields are invalid");
  for (const line of input.lines) {
    if (!line.accountId.trim() || !Number.isInteger(line.debitMinor) || !Number.isInteger(line.creditMinor) || line.debitMinor < 0 || line.creditMinor < 0) throw new Error("Booking lines are invalid");
  }
}

function audit(eventType: string, actorId: string, objectId: string, occurredAt: string, payload: Record<string, unknown>): AuditEvent {
  return { eventType, actorId, objectId, occurredAt, payload: JSON.stringify(payload) };
}
