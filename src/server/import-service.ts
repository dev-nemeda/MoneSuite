import { assertBalanced, type JournalLine } from "./accounting";

export type WbsDocument = Readonly<{ id: string; kind: "invoice" | "credit_note" | "payment"; totalMinor: number }>;
export type ImportedRecord = Readonly<{ externalId: string; contentHash: string; lines: JournalLine[] }>;
export interface ImportRepository { has(externalId: string, contentHash: string): Promise<boolean>; store(record: ImportedRecord): Promise<void>; }

function contentHash(document: WbsDocument) { return `${document.id}:${document.kind}:${document.totalMinor}`; }

function deriveLines(document: WbsDocument): JournalLine[] {
  if (document.totalMinor <= 0) throw new Error("Document amount must be positive");
  if (document.kind === "invoice") return [{ debitMinor: document.totalMinor, creditMinor: 0 }, { debitMinor: 0, creditMinor: document.totalMinor }];
  if (document.kind === "credit_note") return [{ debitMinor: 0, creditMinor: document.totalMinor }, { debitMinor: document.totalMinor, creditMinor: 0 }];
  return [{ debitMinor: document.totalMinor, creditMinor: 0 }, { debitMinor: 0, creditMinor: document.totalMinor }];
}

export async function importDocuments(repository: ImportRepository, documents: ReadonlyArray<WbsDocument>) {
  const summary = { imported: 0, skipped: 0, errors: 0 };
  for (const document of documents) {
    try {
      const hash = contentHash(document);
      if (await repository.has(document.id, hash)) { summary.skipped++; continue; }
      const lines = deriveLines(document);
      assertBalanced(lines);
      await repository.store({ externalId: document.id, contentHash: hash, lines });
      summary.imported++;
    } catch { summary.errors++; }
  }
  return summary;
}
