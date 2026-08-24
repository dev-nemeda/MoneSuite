import { getChatGPTUser } from "@/app/chatgpt-auth";
import { assertAdmin } from "@/src/server/authorization";
import { BookingService } from "@/src/server/booking-service";
import { D1BookingRepository } from "@/src/server/d1-booking-repository";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    const body = await request.json() as { reason?: string };
    const reversal = await new BookingService(new D1BookingRepository()).reverse("nemeda", (await params).id, user!.userId, body.reason ?? "");
    return Response.json(reversal, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Buchung konnte nicht korrigiert werden";
    return Response.json({ message }, { status: message === "Unauthenticated" ? 401 : message === "Forbidden" ? 403 : 409 });
  }
}
