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

function parseWbsAmount(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !/^-?\d+(?:\.\d+)?$/.test(value.trim())) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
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
    const totalAmount = parseWbsAmount(record.total_amount);
    if ((typeof record.id !== "string" && typeof record.id !== "number") || totalAmount === null) {
      throw new Error(`WBS response contains an incomplete document; first row fields: ${describeRecordShape(record)}`);
    }
    return { id: String(record.id), totalAmount };
  });
}
