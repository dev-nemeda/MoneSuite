import { getChatGPTUser } from "@/app/chatgpt-auth";
import { requireSiteIdentity } from "@/src/server/identity";

export async function GET() {
  try {
    const user = await getChatGPTUser();
    return Response.json({ siteAdminUserId: requireSiteIdentity(user?.userId) });
  } catch {
    return Response.json({ message: "Unauthenticated" }, { status: 401 });
  }
}
