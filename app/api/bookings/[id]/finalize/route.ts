import { getChatGPTUser } from "@/app/chatgpt-auth";
import { assertAdmin } from "@/src/server/authorization";
import { BookingService } from "@/src/server/booking-service";
import { D1BookingRepository } from "@/src/server/d1-booking-repository";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    await new BookingService(new D1BookingRepository()).finalize("nemeda", (await params).id, user!.userId);
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Buchung konnte nicht finalisiert werden";
    return Response.json({ message }, { status: message === "Unauthenticated" ? 401 : message === "Forbidden" ? 403 : 409 });
  }
}
