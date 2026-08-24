import { expect, test } from "vitest";
import { assertBalanced, createReversalLines, validateDraftLines } from "../src/server/accounting";

test("rejects journal lines whose debit and credit differ", () => {
  expect(() => assertBalanced([{ debitMinor: 100, creditMinor: 0 }])).toThrow("not balanced");
});

test("accepts a balanced double-entry booking", () => {
  expect(() => assertBalanced([{ debitMinor: 1250, creditMinor: 0 }, { debitMinor: 0, creditMinor: 1250 }])).not.toThrow();
});

test("rejects a journal line that contains both debit and credit", () => {
  expect(() => validateDraftLines([
    { accountId: "1000", debitMinor: 100, creditMinor: 100 },
    { accountId: "3000", debitMinor: 0, creditMinor: 200 },
  ])).toThrow("both debit and credit");
});

test("creates the opposite lines for a correction booking", () => {
  expect(createReversalLines([
    { accountId: "1000", debitMinor: 1250, creditMinor: 0 },
    { accountId: "3000", debitMinor: 0, creditMinor: 1250 },
  ])).toEqual([
    { accountId: "1000", debitMinor: 0, creditMinor: 1250 },
    { accountId: "3000", debitMinor: 1250, creditMinor: 0 },
  ]);
});
