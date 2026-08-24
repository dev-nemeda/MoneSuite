import { expect, test } from "vitest";
import { extractWbsDocuments } from "../src/server/sync-service";

test("accepts a documented WBS data-table response", () => {
  expect(extractWbsDocuments({ data: [{ id: 42, total_amount: 12.5 }] })).toEqual([{ id: "42", totalAmount: 12.5 }]);
});

test("rejects malformed WBS document results instead of inventing records", () => {
  expect(() => extractWbsDocuments({ data: "not-a-list" })).toThrow("WBS response");
});
