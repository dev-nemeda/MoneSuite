import { expect, test } from "vitest";
import { assertBalanced } from "../src/server/accounting";

test("rejects journal lines whose debit and credit differ", () => {
  expect(() => assertBalanced([{ debitMinor: 100, creditMinor: 0 }])).toThrow("not balanced");
});

test("accepts a balanced double-entry booking", () => {
  expect(() => assertBalanced([{ debitMinor: 1250, creditMinor: 0 }, { debitMinor: 0, creditMinor: 1250 }])).not.toThrow();
});
