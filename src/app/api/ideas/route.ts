import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Creative alternative brand ideas + availability hints. */
export async function GET(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`ideas:${ip}`, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterMs: rl.retryAfterMs },
      { status: 429 }
    );
  }

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q || q.length < 2 || q.length > 24) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }

  const { generateIdeas } = await import("@/lib/search");
  try {
    const result = await generateIdeas(q);
    return NextResponse.json(result);
  } catch (err) {
    console.error("ideas failed", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}