import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`search:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Too many searches. Try again in a moment.",
        retryAfterMs: rl.retryAfterMs,
      },
      { status: 429 }
    );
  }

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q || q.length < 2 || q.length > 24) {
    return NextResponse.json(
      { error: "invalid_query", message: "Enter a brand name (2-24 characters)." },
      { status: 400 }
    );
  }
  if (!/^[a-z0-9\s.\-]+$/i.test(q)) {
    return NextResponse.json(
      { error: "invalid_query", message: "Only letters, numbers, spaces, dots and hyphens are allowed." },
      { status: 400 }
    );
  }

  const { runSearch } = await import("@/lib/search");
  const { flushCacheToDisk } = await import("@/lib/checker");

  try {
    const result = await runSearch(q);
    // fire-and-forget disk persistence
    void flushCacheToDisk();
    return NextResponse.json(result);
  } catch (err) {
    console.error("search failed", err);
    return NextResponse.json(
      { error: "internal", message: "Search engine hiccup. Try again." },
      { status: 500 }
    );
  }
}