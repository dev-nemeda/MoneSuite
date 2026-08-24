export type WbsDocumentSummary = Readonly<{ id: string; totalAmount: number }>;

function describeResponseShape(response: Record<string, unknown>) {
  return (
    Object.entries(response)
      .map(([key, value]) =>
        value && typeof value === "object" && !Array.isArray(value)
          ? `${key}[${Object.keys(value as Record<string, unknown>).sort().join(",")}]`
          : key,
      )
      .sort()
      .join(",") || "none"
  );
}

function describeRecordShape(record: Record<string, unknown>) {
  return (
    Object.entries(record)
      .map(([key, value]) => `${key}:${Array.isArray(value) ? "array" : typeof value}`)
      .sort()
      .join(",") || "none"
  );
}

export function extractWbsDocuments(response: Record<string, unknown>): WbsDocumentSummary[] {
  const nestedRows =
    response.data && typeof response.data === "object" && !Array.isArray(response.data)
      ? (response.data as Record<string, unknown>).rows
      : null;
  const rows =
    Array.isArray(response.data) || Array.isArray(response.aaData)
      ? (response.data ?? response.aaData)
      : Array.isArray(nestedRows)
        ? nestedRows
        : null;
  if (!rows) {
    throw new Error(
      `WBS response does not contain a document list; response fields: ${describeResponseShape(response)}`,
    );
  }
  return rows.map((item) => {
    if (!item || typeof item !== "object") throw new Error("WBS response contains an invalid document");
    const record = item as Record<string, unknown>;
    if ((typeof record.id !== "string" && typeof record.id !== "number") || typeof record.total_amount !== "number") {
      throw new Error(`WBS response contains an incomplete document; first row fields: ${describeRecordShape(record)}`);
    }
    return { id: String(record.id), totalAmount: record.total_amount };
  });
}
