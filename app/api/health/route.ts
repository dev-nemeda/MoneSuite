import { getRuntimeConfig } from "@/src/server/env";

export async function GET() {
  try { getRuntimeConfig(process.env); return Response.json({ configured: true }); }
  catch { return Response.json({ configured: false, message: "WBS-Zugangsdaten sind noch nicht als geschützte Laufzeitwerte hinterlegt." }, { status: 503 }); }
}
