import { expect, test } from "vitest";
import { extractWbsDocuments } from "../src/server/sync-service";

test("accepts a documented WBS data-table response", () => {
  expect(extractWbsDocuments({ data: [{ id: 42, total_amount: 12.5 }] })).toEqual([{ id: "42", totalAmount: 12.5 }]);
});

test("accepts the WBS search response returned in data.rows", () => {
  expect(extractWbsDocuments({ data: { rows: [{ id: 44, total_amount: 23.5 }] } })).toEqual([
    { id: "44", totalAmount: 23.5 },
  ]);
});

test("accepts a WBS decimal amount returned as a string", () => {
  expect(extractWbsDocuments({ data: { rows: [{ id: 45, total_amount: "23.50" }] } })).toEqual([
    { id: "45", totalAmount: 23.5 },
  ]);
});

test("rejects malformed WBS document results instead of inventing records", () => {
  expect(() => extractWbsDocuments({ data: { records: [] } })).toThrow("data[records]");
});

test("accepts the documented WBS DataTables aaData response", () => {
  expect(extractWbsDocuments({ aaData: [{ id: 43, total_amount: 19.5 }] })).toEqual([{ id: "43", totalAmount: 19.5 }]);
});

test("describes incomplete WBS document fields without including their values", () => {
  expect(() => extractWbsDocuments({ data: { rows: [{ document_id: 45, total: "23.50" }] } })).toThrow(
    "document_id:number,total:string",
  );
});
