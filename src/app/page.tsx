"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Nav from "@/components/nav";
import Hero from "@/components/hero";
import Marquee from "@/components/marquee";
import Scanner from "@/components/scanner";
import ResultsDashboard from "@/components/results-dashboard";
import ScanningOverlay from "@/components/scanning-overlay";
import Ideas from "@/components/ideas";
import Stats from "@/components/stats";
import HowItWorks from "@/components/how-it-works";
import Footer from "@/components/footer";
import type { SearchResponse } from "@/lib/types";

type Phase = "idle" | "scanning" | "results" | "error";

export default function Home() {
  const [query, setQuery] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Abort any in-flight search when the component unmounts.
  useEffect(() => () => abortRef.current?.abort(), []);

  const search = useCallback(async (raw: string) => {
    const clean = raw.trim().toLowerCase();
    if (!clean) return;

    // Abort any previous in-flight search to prevent stale results
    // from overwriting the new one (race condition fix).
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setQuery(clean);
    setData(null);
    setError(null);
    setPhase("scanning");
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    const t = setTimeout(() => ctrl.abort(), 60000);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(clean)}`, {
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(body?.message ?? "Search failed. Try again.");
      }
      const result = (await res.json()) as SearchResponse;
      // Only apply results if this search wasn't superseded.
      if (abortRef.current !== ctrl) return;
      setData(result);
      setPhase("results");
    } catch (e) {
      clearTimeout(t);
      // Don't show error if this request was aborted by a newer search.
      if (e instanceof DOMException && e.name === "AbortError") return;
      if (abortRef.current !== ctrl) return;
      setError(e instanceof Error ? e.message : "Search failed. Try again.");
      setPhase("error");
    }
  }, []);

  const retry = useCallback(() => {
    if (query) void search(query);
  }, [query, search]);

  return (
    <div id="top" className="min-h-svh bg-ink-950 text-white">
      <Nav />

      <main>
        <Hero onSearch={search} loading={phase === "scanning"} />
        <Marquee />

        <Scanner query={query} />

        <div ref={resultsRef} className="scroll-mt-20">
          {phase === "scanning" ? (
            <ScanningOverlay onSearch={search} />
          ) : (
            <ResultsDashboard
              data={phase === "results" ? data : null}
              loading={false}
              error={phase === "error" ? error : null}
              onRetry={retry}
              onSearch={search}
            />
          )}
        </div>

        <Ideas query={phase === "results" ? query : null} alternatives={data?.alternatives} onSearch={search} />
        <Stats stats={phase === "results" ? data?.stats ?? null : null} />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}