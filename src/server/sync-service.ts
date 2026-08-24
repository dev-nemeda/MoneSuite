export type WbsDocumentSummary = Readonly<{ id: string; totalAmount: number }>;

export function extractWbsDocuments(response: Record<string, unknown>): WbsDocumentSummary[] {
  if (!Array.isArray(response.data)) throw new Error("WBS response does not contain a data list");
  return response.data.map((item) => {
    if (!item || typeof item !== "object") throw new Error("WBS response contains an invalid document");
    const record = item as Record<string, unknown>;
    if ((typeof record.id !== "string" && typeof record.id !== "number") || typeof record.total_amount !== "number") throw new Error("WBS response contains an incomplete document");
    return { id: String(record.id), totalAmount: record.total_amount };
  });
}
