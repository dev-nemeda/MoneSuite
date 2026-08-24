import { expect, test } from "vitest";
import { formatSyncFailure, formatSyncSuccess } from "../src/components/sync-button";

test("formats a server error for the in-app sync popup", () => {
  expect(formatSyncFailure(502, "WBS app token missing; response fields: error,message")).toBe("Fehler 502: WBS app token missing; response fields: error,message");
});

test("explains when a repeated synchronization has no new documents", () => {
  expect(formatSyncSuccess(0, 19)).toBe("Synchronisation abgeschlossen: 0 neue WBS-Dokumente, 19 unverändert.");
});
