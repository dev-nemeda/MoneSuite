import { getChatGPTUser } from "@/app/chatgpt-auth";
import { assertAdmin } from "@/src/server/authorization";
import { getDb } from "@/db";
import { articleCategoryMappings } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    const body = await request.json() as { category?: string; revenueAccountNumber?: string };
    if (!body.category?.trim() || !/^\d{4}$/.test(body.revenueAccountNumber ?? "")) return Response.json({ message: "Kategorie und vierstelliges Konto sind erforderlich." }, { status: 400 });
    await getDb().insert(articleCategoryMappings).values({ id: crypto.randomUUID(), tenantId: "nemeda", category: body.category.trim(), revenueAccountNumber: body.revenueAccountNumber, active: true, createdAt: new Date().toISOString() }).onConflictDoUpdate({ target: [articleCategoryMappings.tenantId, articleCategoryMappings.category], set: { revenueAccountNumber: body.revenueAccountNumber, active: true } });
    return Response.json({ ok: true });
  } catch (error) { return Response.json({ message: error instanceof Error ? error.message : "Speichern fehlgeschlagen" }, { status: 403 }); }
}
