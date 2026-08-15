import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Single-domain live check — powers the realtime scanner preview. */
export async function GET(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`check:${ip}`, 120);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Scanner is throttled. Slow down!",
        retryAfterMs: rl.retryAfterMs,
      },
      { status: 429 }
    );
  }

  const domain = (req.nextUrl.searchParams.get("domain") ?? "").trim().toLowerCase();
  if (!/^[a-z0-9-]{1,63}(\.[a-z]{2,24})+$/.test(domain)) {
    return NextResponse.json({ error: "invalid_domain" }, { status: 400 });
  }

  const { checkDomain } = await import("@/lib/checker");
  try {
    const result = await checkDomain(domain);
    return NextResponse.json(result);
  } catch (err) {
    console.error("check failed", err);
    return NextResponse.json(
      { error: "internal", message: "Check failed." },
      { status: 500 }
    );
  }
}