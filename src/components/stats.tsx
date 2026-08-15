"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import { ScoreRing } from "@/components/ui/score-ring";
import type { ScoredDomain, SearchResponse } from "@/lib/types";

type StatKey = keyof SearchResponse["stats"];

interface TileConfig {
  key: StatKey;
  label: string;
  hint: string;
  voltBg?: boolean;
  stripes?: boolean;
  glow?: boolean;
  border?: string;
  scoreColor?: string;
}

const TILES: TileConfig[] = [
  { key: "shortestAvailable", label: "SHORTEST", hint: "shortest available name" },
  { key: "bestComAlternative", label: "BEST .COM", hint: "top scoring .com" },
  {
    key: "bestAi",
    label: "BEST .AI",
    hint: "the .ai play",
    border: "border-neon-purple/40",
    scoreColor: "purple",
  },
  { key: "bestIndian", label: "INDIAN PICK", hint: "in / co / com" },
  { key: "cheapest", label: "CHEAPEST", hint: "lowest price per year" },
  {
    key: "mostBrandable",
    label: "BRANDABLE",
    hint: "most brandable",
    voltBg: true,
    scoreColor: "acid",
    border: "border-volt/60",
  },
  { key: "bestStartup", label: "STARTUP", hint: "startup-ready extension", stripes: true },
  { key: "mostMemorable", label: "MEMORABLE", hint: "easy to remember", glow: true },
];

function namecheapUrl(domain: string): string {
  return `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(domain)}`;
}

function DomainName({ d, invert }: { d: ScoredDomain; invert?: boolean }) {
  return (
    <span
      className={cn(
        "break-all font-display text-lg font-extrabold uppercase leading-[0.95] tracking-tight sm:text-xl lg:text-2xl",
        invert ? "text-ink-950" : "text-white"
      )}
    >
      {d.label}
      <span className={invert ? "text-ink-950/70" : "text-volt"}>.{d.extension}</span>
    </span>
  );
}

function StatTile({
  cfg,
  d,
  index,
}: {
  cfg: TileConfig;
  d: ScoredDomain | null | undefined;
  index: number;
}) {
  const voltBg = Boolean(cfg.voltBg && d);
  const stripes = Boolean(cfg.stripes && d);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "card-brutal clip-notch relative flex flex-col gap-4 overflow-hidden p-4 sm:gap-5 sm:p-5",
        cfg.border,
        voltBg && "border-volt bg-volt text-ink-950",
        stripes && "diagonal-stripes-dark",
        d && cfg.glow && "shadow-glow"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "sticker shadow-brutal-soft",
            voltBg ? "bg-ink-950 text-volt" : "bg-ink-900 text-white"
          )}
        >
          {cfg.label}
        </span>
        {d && (
          <a
            href={namecheapUrl(d.domain)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${d.domain} on Namecheap`}
            className={cn(
              "rounded-none border-2 p-1.5 transition-colors",
              voltBg
                ? "border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-volt"
                : "border-white/20 text-white/60 hover:border-volt hover:text-volt"
            )}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {d ? (
        <>
          <DomainName d={d} invert={voltBg} />
          <div className="mt-auto flex items-end justify-between gap-3">
            <ScoreRing
              value={d.score}
              size={56}
              label="Score"
              color={cfg.scoreColor ?? (voltBg ? "acid" : "volt")}
              className="sm:hidden"
            />
            <ScoreRing
              value={d.score}
              size={64}
              label="Score"
              color={cfg.scoreColor ?? (voltBg ? "acid" : "volt")}
              className="hidden sm:block"
            />
            <div className="flex flex-col items-end gap-1">
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-widest",
                  voltBg ? "text-ink-950/70" : "text-white/40"
                )}
              >
                {cfg.hint}
              </span>
              <span
                className={cn(
                  "font-mono text-xs font-bold",
                  voltBg ? "text-ink-950" : "text-acid"
                )}
              >
                {formatPrice(d.priceUsd)}
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          <span className="font-display text-4xl font-extrabold leading-none text-white/15 sm:text-5xl">
            —
          </span>
          <div className="mt-auto flex items-end justify-between gap-3">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-white/10 font-mono text-sm text-white/25 sm:h-16 sm:w-16"
              aria-hidden="true"
            >
              —
            </div>
            <span className="font-mono text-[9px] uppercase tracking-widest text-white/25">
              {cfg.hint}
            </span>
          </div>
        </>
      )}
    </motion.article>
  );
}

export default function Stats({ stats }: { stats: SearchResponse["stats"] | null }) {
  const anyPresent = stats != null && Object.values(stats).some(Boolean);

  return (
    <section id="domain-intelligence" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        kicker="INTELLIGENCE"
        title={
          <>
            Domain <span className="text-volt">Intelligence</span>
          </>
        }
      />
      <p className="mt-4 max-w-2xl text-sm text-white/60 sm:mt-6 sm:text-base">
        {anyPresent
          ? "Ranked insights pulled from every available domain in your results."
          : "Search a name to light up these stats."}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 xl:grid-cols-4">
        {TILES.map((cfg, i) => (
          <StatTile key={cfg.key} cfg={cfg} d={stats?.[cfg.key]} index={i} />
        ))}
      </div>
    </section>
  );
}