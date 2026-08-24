export type JournalLine = Readonly<{ debitMinor: number; creditMinor: number }>;
export type BookingLine = Readonly<{ accountId: string; debitMinor: number; creditMinor: number }>;

export function assertBalanced(lines: ReadonlyArray<JournalLine>) {
  const debit = lines.reduce((sum, line) => sum + line.debitMinor, 0);
  const credit = lines.reduce((sum, line) => sum + line.creditMinor, 0);
  if (!lines.length || debit !== credit) throw new Error("Journal entry is not balanced");
}

export function reverseLines(lines: ReadonlyArray<JournalLine>): JournalLine[] {
  assertBalanced(lines);
  return lines.map((line) => ({ debitMinor: line.creditMinor, creditMinor: line.debitMinor }));
}

export function validateDraftLines(lines: readonly BookingLine[]) {
  if (lines.length < 2) throw new Error("At least two booking lines are required");
  for (const line of lines) {
    if (!line.accountId.trim()) throw new Error("An account is required");
    if (!Number.isInteger(line.debitMinor) || !Number.isInteger(line.creditMinor) || line.debitMinor < 0 || line.creditMinor < 0) throw new Error("Amounts must be non-negative whole minor units");
    if (line.debitMinor > 0 && line.creditMinor > 0) throw new Error("A line cannot contain both debit and credit");
    if (line.debitMinor === 0 && line.creditMinor === 0) throw new Error("A line requires a debit or credit amount");
  }
  assertBalanced(lines);
}

export function createReversalLines(lines: readonly BookingLine[]): BookingLine[] {
  validateDraftLines(lines);
  return lines.map((line) => ({ accountId: line.accountId, debitMinor: line.creditMinor, creditMinor: line.debitMinor }));
}
