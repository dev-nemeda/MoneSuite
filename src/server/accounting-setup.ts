import { getDb } from "../../db";
import { accountingSettings, accounts } from "../../db/schema";
import { swissKmuStarterAccounts } from "./swiss-kmu-chart";

export async function ensureAccountingSetup() {
  const db = getDb();
  const now = new Date().toISOString();
  await db.insert(accountingSettings).values({ id: "default", vatEnabled: false, updatedAt: now }).onConflictDoNothing();
  for (const account of swissKmuStarterAccounts) {
    await db.insert(accounts).values({ id: crypto.randomUUID(), ...account, active: true }).onConflictDoNothing();
  }
}
