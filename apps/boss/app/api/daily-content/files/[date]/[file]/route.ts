import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";

import { artifactPath, assertDailyDate } from "@/lib/daily-content/archive";

export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  "poster.png": "image/png",
  "video-script.md": "text/markdown; charset=utf-8",
  "publish-copy.md": "text/markdown; charset=utf-8",
  "daily-report.md": "text/markdown; charset=utf-8",
  "qc-report.json": "application/json; charset=utf-8",
  "run-log.ndjson": "application/x-ndjson; charset=utf-8",
  "notification.json": "application/json; charset=utf-8",
  "raw-content.json": "application/json; charset=utf-8",
};

export async function GET(_request: Request, context: { params: Promise<{ date: string; file: string }> }) {
  try {
    const { date, file } = await context.params;
    const body = await readFile(artifactPath(assertDailyDate(date), file));
    return new Response(body, {
      headers: {
        "content-type": contentTypes[file] || "application/octet-stream",
        "content-disposition": file === "poster.png" ? "inline" : `attachment; filename=\"${file}\"`,
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return NextResponse.json({ ok: false, error: code === "ENOENT" ? "文件不存在" : "文件请求无效" }, { status: code === "ENOENT" ? 404 : 400 });
  }
}
