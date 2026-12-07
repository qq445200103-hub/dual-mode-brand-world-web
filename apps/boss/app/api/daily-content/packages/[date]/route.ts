import { NextResponse } from "next/server";

import { assertDailyDate, readDailyPackage } from "@/lib/daily-content/archive";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ date: string }> }) {
  try {
    const { date } = await context.params;
    const item = await readDailyPackage(assertDailyDate(date));
    if (!item) return NextResponse.json({ ok: false, error: "未找到该日期的内容包" }, { status: 404 });
    return NextResponse.json({ ok: true, package: item });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "日期无效" }, { status: 400 });
  }
}
