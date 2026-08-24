export type TenantAccountingRecord = Readonly<{ tenantId: string; externalId: string; isCurrent: boolean }>;

export function currentRecordsForTenant(tenantId: string, records: ReadonlyArray<TenantAccountingRecord>) {
  return records.filter((record) => record.tenantId === tenantId && record.isCurrent);
}
