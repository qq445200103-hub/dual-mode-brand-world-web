import { NextResponse } from "next/server";
import { readPublishedCommunityPosts } from "@/lib/social-teahouse-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const posts = await readPublishedCommunityPosts();

  return NextResponse.json(
    {
      posts,
      generatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
