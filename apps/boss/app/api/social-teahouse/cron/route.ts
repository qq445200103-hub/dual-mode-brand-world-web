import { NextRequest, NextResponse } from "next/server";
import { generateDailyCommunityBatch } from "@/lib/social-teahouse-automation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function isAuthorized(request: NextRequest, secret: string) {
  const authorization = request.headers.get("authorization");
  const cronHeader = request.headers.get("x-cron-secret");
  return authorization === `Bearer ${secret}` || cronHeader === secret;
}

async function runDailyGeneration(request: NextRequest) {
  const secret = process.env.XCL_COMMUNITY_CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "Daily community generation is not configured." },
      { status: 503 },
    );
  }

  if (!isAuthorized(request, secret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const result = await generateDailyCommunityBatch();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Daily social teahouse generation failed.", error);
    return NextResponse.json(
      { error: "Daily community generation failed." },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return runDailyGeneration(request);
}

export async function POST(request: NextRequest) {
  return runDailyGeneration(request);
}
