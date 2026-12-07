import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

import { runDailyContent } from "@/lib/daily-content/runner";

export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const expected = process.env.XCL_DAILY_CONTENT_CRON_SECRET?.trim();
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function execute(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false, error: "未授权" }, { status: 401 });
  const url = new URL(request.url);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  try {
    const manifest = await runDailyContent({ date: url.searchParams.get("date") || today, force: url.searchParams.get("force") === "1" });
    return NextResponse.json({ ok: true, manifest });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "任务执行失败" }, { status: 500 });
  }
}

export const GET = execute;
export const POST = execute;
