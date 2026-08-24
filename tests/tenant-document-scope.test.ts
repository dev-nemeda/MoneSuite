import { expect, test } from "vitest";
import { currentRecordsForTenant } from "../src/server/tenant-document-scope";

test("never returns accounting records from another tenant", () => {
  expect(currentRecordsForTenant("tenant-a", [
    { tenantId: "tenant-a", externalId: "one", isCurrent: true },
    { tenantId: "tenant-b", externalId: "two", isCurrent: true },
  ])).toEqual([{ tenantId: "tenant-a", externalId: "one", isCurrent: true }]);
});
