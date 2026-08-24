export type StoredWbsDocument = Readonly<{
  externalId: string;
  amountMinor: number;
  contentHash: string;
}>;

export function toMinorUnits(amount: number) {
  if (!Number.isFinite(amount)) throw new Error("WBS document must contain a valid WBS amount");

  const minor = Math.round(amount * 100);
  if (!Number.isSafeInteger(minor)) throw new Error("WBS document amount is outside the supported range");

  return minor;
}

export function makeStoredWbsDocument(externalId: string, amount: number): StoredWbsDocument {
  const amountMinor = toMinorUnits(amount);
  return {
    externalId,
    amountMinor,
    contentHash: `wbs-billing-document:${externalId}:${amountMinor}`,
  };
}
