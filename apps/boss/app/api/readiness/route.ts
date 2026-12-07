import { NextResponse } from "next/server";

import { getBossReadinessReport } from "@/lib/readiness";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await getBossReadinessReport();
  return NextResponse.json(report, {
    status: report.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
