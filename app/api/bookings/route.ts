import { getChatGPTUser } from "@/app/chatgpt-auth";
import { assertAdmin } from "@/src/server/authorization";
import { BookingService, type BookingInput } from "@/src/server/booking-service";
import { D1BookingRepository } from "@/src/server/d1-booking-repository";

const tenantId = "nemeda";

export async function POST(request: Request) {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    const body = await request.json() as Omit<BookingInput, "tenantId">;
    const booking = await new BookingService(new D1BookingRepository()).createDraft({ ...body, tenantId }, user!.userId);
    return Response.json(booking, { status: 201 });
  } catch (error) {
    return Response.json({ message: error instanceof Error ? error.message : "Buchung konnte nicht gespeichert werden" }, { status: statusFor(error) });
  }
}

export async function GET() {
  try {
    const user = await getChatGPTUser();
    assertAdmin(user?.userId, process.env.MONESUITE_ADMIN_USER_ID);
    return Response.json(await new D1BookingRepository().list(tenantId));
  } catch (error) {
    return Response.json({ message: error instanceof Error ? error.message : "Journal konnte nicht geladen werden" }, { status: statusFor(error) });
  }
}

function statusFor(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  return message === "Unauthenticated" ? 401 : message === "Forbidden" ? 403 : 400;
}
