import { expect, test } from "vitest";
import { importDocuments, type ImportRepository } from "../src/server/import-service";

test("skips a document already imported with the same immutable WBS hash", async () => {
  const stored: string[] = [];
  const repository: ImportRepository = {
    has: async () => true,
    store: async (record) => { stored.push(record.externalId); },
  };
  await expect(importDocuments(repository, [{ id: "42", kind: "invoice", totalMinor: 1200 }])).resolves.toEqual({ imported: 0, skipped: 1, errors: 0 });
  expect(stored).toEqual([]);
});

test("derives a balanced receivable and revenue booking from an imported invoice", async () => {
  const stored: unknown[] = [];
  const repository: ImportRepository = { has: async () => false, store: async (record) => { stored.push(record); } };
  await importDocuments(repository, [{ id: "43", kind: "invoice", totalMinor: 1200 }]);
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ lines: [{ debitMinor: 1200, creditMinor: 0 }, { debitMinor: 0, creditMinor: 1200 }] });
});
