import { getChatGPTUser } from "@/app/chatgpt-auth";
import { assertAdmin } from "@/src/server/authorization";
import { getRuntimeConfig } from "@/src/server/env";
import { extractWbsDocuments } from "@/src/server/sync-service";
import { WbsClient } from "@/src/server/wbs-client";

export async function POST() {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    const client = new WbsClient(getRuntimeConfig(process.env));
    const documents = extractWbsDocuments(await client.listBillingDocuments());
    return Response.json({ importedSourceDocuments: documents.length, documents });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Synchronisation fehlgeschlagen";
    const status = message === "Unauthenticated" ? 401 : message === "Forbidden" ? 403 : 502;
    return Response.json({ message }, { status });
  }
}
