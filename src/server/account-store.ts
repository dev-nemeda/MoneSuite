import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { accounts, fiscalYears } from "@/db/schema";

export async function getActiveAccounts(tenantId: string) {
  return getDb().select({ id: accounts.id, number: accounts.number, name: accounts.name }).from(accounts).where(and(eq(accounts.tenantId, tenantId), eq(accounts.active, true))).orderBy(asc(accounts.number));
}

export async function getOpenFiscalYears(tenantId: string) {
  return getDb().select({ id: fiscalYears.id, name: fiscalYears.name }).from(fiscalYears).where(and(eq(fiscalYears.tenantId, tenantId), eq(fiscalYears.closedAt, null))).orderBy(asc(fiscalYears.startsOn));
}
