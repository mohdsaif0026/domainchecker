"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import type { AvailabilityStatus } from "@/lib/types";

type RowStatus = "checking" | AvailabilityStatus;

interface ScanRow {
  domain: string;
  status: RowStatus;
  index: number;
}

const DEMO_ROWS: { domain: string; status: AvailabilityStatus }[] = [
  { domain: "saiftech.com", status: "registered" },
  { domain: "saiftech.ai", status: "available" },
  { domain: "saiftech.dev", status: "registered" },
  { domain: "saiftech.in", status: "available" },
  { domain: "saiftech.io", status: "available" },
  { domain: "getsaiftech.com", status: "available" },
  { domain: "saiftechlabs.com", status: "registered" },
  { domain: "saiftech.app", status: "available" },
];

const CHIPS = [
  { label: "checks/sec", value: "1.4" },
  { label: "latency", value: "~210ms" },
  { label: "veracity", value: "authoritative" },
];

function buildCandidates(q: string): string[] {
  const clean = q.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!clean) return [];
  // `.co` is excluded — no working public RDAP/WHOIS, always returns "unknown".
  return [
    `${clean}.com`,
    `${clean}.ai`,
    `${clean}.in`,
    `${clean}.dev`,
    `${clean}.io`,
    `get${clean}.com`,
    `try${clean}.io`,
    `${clean}labs.com`,
  ].slice(0, 8);
}

function StatusWord({ status }: { status: AvailabilityStatus }) {
  const map: Record<AvailabilityStatus, { text: string; cls: string; glow?: boolean }> = {
    available: { text: "AVAILABLE", cls: "text-volt", glow: true },
    registered: { text: "REGISTERED", cls: "text-white/40" },
    unknown: { text: "UNKNOWN", cls: "text-gold" },
  };
  const s = map[status];
  return (
    <span
      className={cn(
        "shrink-0 font-mono text-[10px] font-bold uppercase tracking-widest sm:text-xs",
        s.cls
      )}
      style={s.glow ? { textShadow: "0 0 12px rgba(232,255,58,0.7)" } : undefined}
    >
      {s.text}
    </span>
  );
}

export default function Scanner({ query }: { query: string | null }) {
  const [rows, setRows] = useState<ScanRow[]>([]);

  // self-contained demo loop when no live query
  useEffect(() => {
    if (query) return;
    const handles: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const loop = () => {
      DEMO_ROWS.forEach((row, i) => {
        handles.push(
          setTimeout(() => {
            if (cancelled) return;
            setRows((prev) => [...prev, { domain: row.domain, status: "checking", index: i }]);
          }, i * 700)
        );
        handles.push(
          setTimeout(() => {
            if (cancelled) return;
            setRows((prev) =>
              prev.map((r) => (r.index === i ? { ...r, status: row.status } : r))
            );
          }, i * 700 + 420)
        );
      });
      const end = DEMO_ROWS.length * 700 + 420;
      handles.push(
        setTimeout(() => {
          if (cancelled) return;
          setRows([]);
          loop();
        }, end + 1600)
      );
    };

    setRows([]);
    loop();
    return () => {
      cancelled = true;
      handles.forEach(clearTimeout);
    };
  }, [query]);

  // live sequential checks, only echoing what /api/check returns
  useEffect(() => {
    if (!query) return;
    const domains = buildCandidates(query);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    let cancelled = false;
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    setRows([]);

    void (async () => {
      for (let i = 0; i < domains.length; i++) {
        if (cancelled) return;
        setRows((prev) => [...prev, { domain: domains[i], status: "checking", index: i }]);
        await sleep(300);
        if (cancelled) return;
        let status: AvailabilityStatus = "unknown";
        try {
          const res = await fetch(`/api/check?domain=${encodeURIComponent(domains[i])}`, {
            signal: controller.signal,
          });
          if (!res.ok) throw new Error("check failed");
          const data = (await res.json()) as { status?: AvailabilityStatus };
          status = data.status ?? "unknown";
        } catch {
          status = "unknown";
        }
        if (cancelled) return;
        setRows((prev) => prev.map((r) => (r.index === i ? { ...r, status } : r)));
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <section id="live-scanner" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading kicker="LIVE FEED" title="Domain Scanner" />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start sm:mt-10 sm:gap-8">
        <div className="clip-notch border-2 border-white/10 bg-ink-900 shadow-brutal">
          <div className="flex items-center gap-2 border-b-2 border-white/10 px-3 py-2.5 sm:px-4 sm:py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-volt sm:h-3 sm:w-3" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-acid sm:h-3 sm:w-3" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-neon-red sm:h-3 sm:w-3" aria-hidden="true" />
            <span className="ml-2 font-mono text-[10px] text-white/50 sm:ml-3 sm:text-xs">
              csdomain-scan:~$
              <span
                className="ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-volt animate-blink sm:h-3.5 sm:w-2"
                aria-hidden="true"
              />
            </span>
          </div>
          <div
            role="log"
            aria-live="polite"
            aria-label="Live domain scan results"
            className="min-h-[240px] px-3 py-3 sm:min-h-[340px] sm:px-6 sm:py-4"
          >
            <p className="font-mono text-[10px] text-white/25 sm:text-xs">
              csdomain v2.0 — sequential rdap/whois sweep · 8 domains max
            </p>
            <div className="mt-3 space-y-1.5 sm:mt-4">
              {rows.length === 0 && (
                <p className="font-mono text-[10px] text-white/25 sm:text-xs">
                  awaiting payload
                  <span className="animate-blink text-volt">▌</span>
                </p>
              )}
              {rows.map((row) => (
                <motion.div
                  key={row.index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center justify-between gap-2 py-0.5 sm:gap-3"
                >
                  <span className="flex min-w-0 items-baseline gap-1.5 font-mono text-[11px] sm:text-sm">
                    <span className="text-white/30">$</span>
                    <span className="hidden text-white/30 sm:inline">checking</span>
                    <span className="truncate text-white/90">{row.domain}</span>
                  </span>
                  {row.status === "checking" ? (
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-volt/70">
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      probing
                    </span>
                  ) : (
                    <StatusWord status={row.status} />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <aside
          aria-hidden="true"
          className="hidden shrink-0 flex-col items-center gap-6 lg:flex lg:w-60 xl:w-72"
        >
          <span className="sticker bg-ink-900 text-white shadow-brutal-soft">
            <ShieldCheck className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
            RDAP + WHOIS VERIFIED
          </span>

          <div className="relative flex h-44 w-44 items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-volt/40 animate-spin-slow" />
            <div className="absolute inset-7 rounded-full border border-white/10" />
            <div className="absolute inset-14 rounded-full border border-white/5" />
            <div className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-volt shadow-glow" />
            </div>
          </div>

          <dl className="w-full space-y-2">
            {CHIPS.map((c) => (
              <div
                key={c.label}
                className="flex items-center justify-between gap-2 border border-white/10 bg-ink-900 px-3 py-2 font-mono text-[11px]"
              >
                <dt className="uppercase tracking-wider text-white/40">{c.label}</dt>
                <dd className="font-bold text-acid">{c.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}