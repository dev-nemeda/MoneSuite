import { expect, test } from "vitest";
import { getRuntimeConfig } from "../src/server/env";

test("rejects a missing WBS setting", () => {
  expect(() => getRuntimeConfig({ WBS_COMPANY_ID: "55464799" })).toThrow("WBS_APP_KEY");
});
