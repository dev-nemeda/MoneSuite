import { expect, test } from "vitest";
import { formatSyncFailure } from "../src/components/sync-button";

test("formats a server error for the in-app sync popup", () => {
  expect(formatSyncFailure(502, "WBS app token missing; response fields: error,message")).toBe("Fehler 502: WBS app token missing; response fields: error,message");
});
