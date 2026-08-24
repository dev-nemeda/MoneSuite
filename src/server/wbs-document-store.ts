import { and, eq } from "drizzle-orm";
import { getDb } from "../../db";
import { auditEvents, importedDocuments } from "../../db/schema";
import { makeStoredWbsDocument } from "./wbs-document-normalization";

export { toMinorUnits } from "./wbs-document-normalization";

const sourceType = "wbs_billing_document";

export async function persistWbsDocuments(
  tenantId: string,
  documents: ReadonlyArray<Readonly<{ id: string; totalAmount: number }>>,
  actorId: string,
) {
  const db = getDb();
  const importedAt = new Date().toISOString();
  const summary = { imported: 0, skipped: 0 };

  for (const document of documents) {
    const revision = makeStoredWbsDocument(document.id, document.totalAmount);
    const current = await db
      .select()
      .from(importedDocuments)
      .where(
        and(
          eq(importedDocuments.externalId, revision.externalId),
          eq(importedDocuments.tenantId, tenantId),
          eq(importedDocuments.sourceType, sourceType),
          eq(importedDocuments.isCurrent, true),
        ),
      )
      .limit(1);

    if (current[0]?.contentHash === revision.contentHash) {
      summary.skipped++;
      continue;
    }

    if (current[0]) {
      await db
        .update(importedDocuments)
        .set({ isCurrent: false })
        .where(eq(importedDocuments.id, current[0].id));
    }

    const existingRevision = await db
      .select({ id: importedDocuments.id })
      .from(importedDocuments)
      .where(
        and(
          eq(importedDocuments.externalId, revision.externalId),
          eq(importedDocuments.tenantId, tenantId),
          eq(importedDocuments.contentHash, revision.contentHash),
          eq(importedDocuments.sourceType, sourceType),
        ),
      )
      .limit(1);

    if (existingRevision[0]) {
      await db
        .update(importedDocuments)
        .set({ isCurrent: true })
        .where(eq(importedDocuments.id, existingRevision[0].id));
    } else {
      await db.insert(importedDocuments).values({
        id: crypto.randomUUID(),
        tenantId,
        externalId: revision.externalId,
        contentHash: revision.contentHash,
        sourceType,
        amountMinor: revision.amountMinor,
        isCurrent: true,
        importedAt,
      });
    }

    await db.insert(auditEvents).values({
      id: crypto.randomUUID(),
      eventType: "wbs_document_imported",
      actorId,
      objectType: "imported_document",
      objectId: revision.externalId,
      payload: JSON.stringify({ sourceType, contentHash: revision.contentHash, amountMinor: revision.amountMinor }),
      occurredAt: importedAt,
    });
    summary.imported++;
  }

  return summary;
}

export async function getWbsDocumentDashboard(tenantId: string) {
  const rows = await getDb()
    .select({ amountMinor: importedDocuments.amountMinor })
    .from(importedDocuments)
    .where(and(eq(importedDocuments.tenantId, tenantId), eq(importedDocuments.sourceType, sourceType), eq(importedDocuments.isCurrent, true)));

  return { documentCount: rows.length, totalMinor: rows.reduce((total, row) => total + row.amountMinor, 0) };
}

export async function getCurrentWbsDocuments(tenantId: string) {
  return getDb().select({ externalId: importedDocuments.externalId, amountMinor: importedDocuments.amountMinor, importedAt: importedDocuments.importedAt }).from(importedDocuments).where(and(eq(importedDocuments.tenantId, tenantId), eq(importedDocuments.sourceType, sourceType), eq(importedDocuments.isCurrent, true)));
}
