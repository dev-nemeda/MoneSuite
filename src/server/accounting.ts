export type JournalLine = Readonly<{ debitMinor: number; creditMinor: number }>;

export function assertBalanced(lines: ReadonlyArray<JournalLine>) {
  const debit = lines.reduce((sum, line) => sum + line.debitMinor, 0);
  const credit = lines.reduce((sum, line) => sum + line.creditMinor, 0);
  if (!lines.length || debit !== credit) throw new Error("Journal entry is not balanced");
}

export function reverseLines(lines: ReadonlyArray<JournalLine>): JournalLine[] {
  assertBalanced(lines);
  return lines.map((line) => ({ debitMinor: line.creditMinor, creditMinor: line.debitMinor }));
}
