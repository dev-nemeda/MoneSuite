import { expect, test } from "vitest";
import { toMinorUnits } from "../src/server/wbs-document-normalization";

test("converts a real WBS document amount to exact minor units", () => {
  expect(toMinorUnits(23.5)).toBe(2350);
});

test("rejects document amounts that cannot be represented safely", () => {
  expect(() => toMinorUnits(Number.NaN)).toThrow("valid WBS amount");
});
