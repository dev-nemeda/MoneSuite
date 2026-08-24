import { expect, test } from "vitest";
import { calculateBookingDifference } from "../src/components/booking-form";

test("calculates the remaining credit amount for a manual booking", () => {
  expect(calculateBookingDifference([
    { accountId: "bank", debitMinor: 1250, creditMinor: 0 },
    { accountId: "income", debitMinor: 0, creditMinor: 0 },
  ])).toBe(1250);
});

test("returns zero for a balanced manual booking", () => {
  expect(calculateBookingDifference([
    { accountId: "bank", debitMinor: 1250, creditMinor: 0 },
    { accountId: "income", debitMinor: 0, creditMinor: 1250 },
  ])).toBe(0);
});
