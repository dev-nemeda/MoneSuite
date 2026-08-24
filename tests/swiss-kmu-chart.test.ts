import { expect, test } from "vitest";
import { swissKmuStarterAccounts } from "../src/server/swiss-kmu-chart";

test("contains the core Swiss KMU accounts required for WBS accounting", () => {
  expect(swissKmuStarterAccounts.map((account) => account.number)).toEqual(
    expect.arrayContaining(["1000", "1020", "1100", "2000", "2200", "3000"]),
  );
});
