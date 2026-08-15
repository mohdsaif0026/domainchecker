"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, RefreshCw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import { Tag } from "@/components/ui/tag";
import { useCopy } from "@/lib/hooks";
import type { IdeaResult, IdeasResponse } from "@/lib/types";

const TEASERS = [
  "sparkify",
  "loopstack",
  "namelab",
  "voltbase",
  "ideax",
  "brandly",
  "cloudrift",
  "saifify",
];

interface IdeasProps {
  query: string | null;
  alternatives?: string[];
  onSearch?: (q: string) => void;
}

function DomainChip({ domain, available }: { domain: string; available: boolean | null }) {
  const { copied, copy } = useCopy();
  return (
    <div className="flex items-center justify-between gap-2 border border-white/10 bg-ink-900 px-3 py-2">
      <span className="truncate font-mono text-xs text-white/90 sm:text-sm">{domain}</span>
      <span className="flex shrink-0 items-center gap-2">
        {available === true ? (
          <Tag tone="volt">available</Tag>
        ) : available === false ? (
          <Tag tone="glass">taken</Tag>
        ) : (
          <Tag tone="gold">?</Tag>
        )}
        <button
          type="button"
          onClick={() => void copy(domain)}
          aria-label={`Copy ${domain}`}
          className="rounded-none border border-white/15 p-1.5 text-white/60 transition-colors hover:border-volt hover:text-volt"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </span>
    </div>
  );
}

export default function Ideas({ query, alternatives, onSearch }: IdeasProps) {
  const [ideas, setIdeas] = useState<IdeaResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    let cancelled = false;

    setLoading(true);
    setError(false);
    setIdeas([]);

    fetch(`/api/ideas?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("ideas failed");
        return res.json() as Promise<IdeasResponse>;
      })
      .then((data) => {
        if (!cancelled) setIdeas(data.ideas);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, bump]);

  const teaserNames = alternatives?.length
    ? [...alternatives.slice(0, 4), ...TEASERS].slice(0, 12)
    : TEASERS;

  return (
    <section id="ai-ideas" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
        <div>
          <SectionHeading
            kicker="AI IDEAS"
            title={
              <>
                Nothing good?
                <br />
                <span className="text-volt">We found 50 more.</span>
              </>
            }
          />
          <p className="mt-4 max-w-2xl text-sm text-white/60 sm:mt-6 sm:text-base">
            A neural idea engine spawns fresh brand names from your search and pre-scans two
            extensions each for availability.
          </p>
        </div>
        {query && (
          <button
            type="button"
            onClick={() => setBump((b) => b + 1)}
            disabled={loading}
            aria-label="Surprise me with fresh ideas"
            className={cn("btn-outline-brutal", loading && "animate-wiggle")}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} aria-hidden="true" />
            Surprise me
          </button>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={`s-${i}`} className="card-brutal clip-cut p-5 sm:p-6">
              <div className="skeleton h-8 w-32" />
              <div className="skeleton mt-5 h-4 w-full" />
              <div className="skeleton mt-2 h-4 w-2/3" />
              <div className="skeleton mt-6 h-10 w-full" />
            </div>
          ))}

        {!loading && error && (
          <div className="col-span-full flex flex-col items-center gap-4 py-12 sm:py-16">
            <p className="font-mono text-sm font-bold uppercase tracking-wider text-neon-red">
              ideas feed dropped the signal.
            </p>
            <button
              type="button"
              onClick={() => setBump((b) => b + 1)}
              className="btn-outline-brutal"
            >
              Retry
            </button>
          </div>
        )}

        {!loading &&
          !error &&
          query &&
          ideas.length > 0 &&
          ideas.map((idea, i) => (
            <motion.article
              key={idea.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="card-brutal clip-cut flex flex-col gap-4 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-2xl lg:text-3xl">
                  {idea.name}
                </h3>
                <button
                  type="button"
                  onClick={() => onSearch?.(idea.name)}
                  aria-label={`Search this name: ${idea.name}`}
                  className="rounded-none border-2 border-white/20 p-2 text-white/60 transition-colors hover:border-volt hover:bg-volt hover:text-ink-950"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm text-white/60">{idea.why}</p>
              <div className="mt-auto flex flex-col gap-2">
                {idea.domains.map((d) => (
                  <DomainChip key={d.domain} domain={d.domain} available={d.available} />
                ))}
              </div>
            </motion.article>
          ))}

        {!loading && !error && !query && (
          <>
            {teaserNames.map((name, i) => (
              <motion.article
                key={name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="card-brutal clip-cut flex flex-col gap-4 p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <Sparkles className="h-5 w-5 text-volt" aria-hidden="true" />
                  <span className="rounded-full border border-gold/40 bg-white/5 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-gold backdrop-blur-sm">
                    press search to light up
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-white/85 sm:mt-6 sm:text-3xl">
                  {name}
                </h3>
              </motion.article>
            ))}
          </>
        )}
      </div>
    </section>
  );
}