import { NextResponse } from "next/server";

import { listDailyPackages } from "@/lib/daily-content/archive";

export const dynamic = "force-dynamic";

export async function GET() {
  const packages = await listDailyPackages();
  return NextResponse.json({ ok: true, packages });
}
