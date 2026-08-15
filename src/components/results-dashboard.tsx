"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AlertTriangle, FilterX, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import SearchBar from "@/components/search-bar";
import StatsSummary from "./stats-summary";
import DomainCard from "./domain-card";
import EmptyState from "./empty-state";
import type { ScoredDomain, SearchResponse } from "@/lib/types";

type StatusFilter = "all" | "available" | "registered" | "unknown";
type TraitFilter = "all" | "short" | "best" | "cheap";
type SortKey = "best" | "score" | "shortest" | "extension" | "availability";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "whitespace-nowrap rounded-none border-2 px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition-colors",
        active
          ? "border-volt bg-volt text-ink-950 shadow-brutal-soft"
          : "border-white/15 bg-ink-850 text-white/60 hover:border-white/40 hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

function RailLabel({ children }: { children: ReactNode }) {
  return (
    <span className="flex-shrink-0 font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
      {children}
    </span>
  );
}

function SkeletonGrid() {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3"
      aria-busy="true"
      aria-label="Scanning domains"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton h-56 sm:h-64" />
      ))}
    </div>
  );
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="card-brutal flex flex-col items-center gap-4 p-8 text-center sm:p-10">
      <AlertTriangle className="h-10 w-10 text-neon-red" aria-hidden="true" />
      <h3 className="font-display text-2xl font-bold uppercase text-neon-red">Scan failed</h3>
      <p className="max-w-md font-mono text-sm text-white/60">{message}</p>
      <button type="button" onClick={onRetry} className="btn-brutal px-5 py-2.5 text-xs">
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry
      </button>
    </div>
  );
}

export default function ResultsDashboard({
  data,
  loading,
  error,
  onRetry,
  onSearch,
}: {
  data: SearchResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSearch: (q: string) => void;
}) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [ext, setExt] = useState<string>("all");
  const [trait, setTrait] = useState<TraitFilter>("all");
  const [sort, setSort] = useState<SortKey>("best");

  const resetFilters = () => {
    setStatus("all");
    setExt("all");
    setTrait("all");
    setSort("best");
  };

  const extensions = useMemo(
    () => Array.from(new Set((data?.generated ?? []).map((d) => d.extension))).sort(),
    [data]
  );

  const filtered = useMemo(() => {
    if (!data) return [] as ScoredDomain[];
    let list = data.generated;
    if (status !== "all") list = list.filter((d) => d.status === status);
    if (ext !== "all") list = list.filter((d) => d.extension === ext);
    if (trait === "short") list = list.filter((d) => d.label.length <= 6);
    if (trait === "best") list = list.filter((d) => d.score >= 80);
    if (trait === "cheap") list = list.filter((d) => (d.priceUsd ?? Infinity) <= 15);
    return list;
  }, [data, status, ext, trait]);

  const ranked = useMemo(() => {
    const rank = (d: ScoredDomain) =>
      d.status === "available" ? 0 : d.status === "registered" ? 1 : 2;
    const list = [...filtered];
    switch (sort) {
      case "score":
        list.sort((a, b) => b.score - a.score);
        break;
      case "shortest":
        list.sort((a, b) => a.label.length - b.label.length);
        break;
      case "extension":
        list.sort((a, b) => a.extension.localeCompare(b.extension) || b.score - a.score);
        break;
      default:
        list.sort((a, b) => rank(a) - rank(b) || b.score - a.score);
    }
    return list;
  }, [filtered, sort]);

  if (loading) return <SkeletonGrid />;
  if (error) return <ErrorPanel message={error} onRetry={onRetry} />;
  if (!data) return <EmptyState onSearch={onSearch} />;

  return (
    <section className="relative">
      <div className="glass-strong sticky top-[56px] z-30 border-b-2 border-white/10 sm:top-[64px]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex-1">
              <SearchBar size="sticky" onSubmit={onSearch} defaultValue={data.query} />
            </div>
            <span className="sticker flex-shrink-0 self-start border-ink-950 bg-ink-800 font-mono text-white/80 shadow-brutal-soft lg:self-auto">
              scanned in {(data.tookMs / 1000).toFixed(1)}s
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <StatsSummary data={data} />

        <div className="mt-6 space-y-4 pb-16 sm:mt-8 sm:pb-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-wider text-white/50">
              Showing{" "}
              <span className="font-bold text-volt">{ranked.length}</span> of {data.generated.length}{" "}
              domains
            </p>
            <label className="flex items-center gap-2">
              <span className="hidden font-display text-[11px] font-bold uppercase tracking-widest text-white/50 sm:inline">
                Sort
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort domains"
                className="cursor-pointer rounded-none border-2 border-white/20 bg-ink-900 px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider text-volt outline-none focus:border-volt"
              >
                <option value="best">Best Match</option>
                <option value="score">Brand Score</option>
                <option value="shortest">Shortest</option>
                <option value="extension">Extension</option>
                <option value="availability">Availability</option>
              </select>
            </label>
          </div>

          <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
            <div className="flex w-max items-center gap-2">
              <RailLabel>Status</RailLabel>
              {(["all", "available", "registered", "unknown"] as StatusFilter[]).map((s) => (
                <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
                  {s === "all" ? "All" : s[0].toUpperCase() + s.slice(1)}
                </Chip>
              ))}

              <span className="mx-2 h-5 w-px bg-white/10" aria-hidden="true" />
              <RailLabel>TLD</RailLabel>
              <Chip active={ext === "all"} onClick={() => setExt("all")}>
                All TLDs
              </Chip>
              {extensions.map((e) => (
                <Chip key={e} active={ext === e} onClick={() => setExt(e)}>
                  .{e}
                </Chip>
              ))}

              <span className="mx-2 h-5 w-px bg-white/10" aria-hidden="true" />
              <RailLabel>Trait</RailLabel>
              {(
                [
                  ["short", "Short"],
                  ["best", "Best Score"],
                  ["cheap", "Cheapest"],
                ] as [TraitFilter, string][]
              ).map(([key, label]) => (
                <Chip key={key} active={trait === key} onClick={() => setTrait(key)}>
                  {label}
                </Chip>
              ))}
            </div>
          </div>

          {ranked.length === 0 ? (
            <div className="card-brutal flex flex-col items-center gap-4 p-8 text-center sm:p-10">
              <FilterX className="h-8 w-8 text-white/40" aria-hidden="true" />
              <p className="font-display text-xl font-bold uppercase tracking-tight text-white">
                No domains match those filters
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-outline-brutal px-4 py-2 text-xs"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
              {ranked.map((d, i) => (
                <DomainCard key={d.domain} domain={d} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}