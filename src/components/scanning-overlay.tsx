"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Radar, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import SearchBar from "@/components/search-bar";

const STAGES = [
  { label: "Analyzing domain possibilities...", icon: Zap },
  { label: "Checking registration status...", icon: Radar },
  { label: "Finding available alternatives...", icon: Sparkles },
] as const;

/**
 * Full-width animated scan overlay shown while /api/search is in flight.
 */
export default function ScanningOverlay({ onSearch }: { onSearch: (q: string) => void }) {
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 1600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => {
      setProgress((p) => Math.min(96, p + Math.random() * 6));
    }, 420);
    return () => clearInterval(iv);
  }, []);

  const Active = STAGES[stage];

  return (
    <section className="relative overflow-hidden border-y-2 border-white/10 bg-ink-950 py-20">
      <div className="pointer-events-none absolute inset-0 bg-grid-volt bg-[size:44px_44px]" aria-hidden="true" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="sticker border-ink-950 bg-acid text-ink-950 shadow-brutal-soft"
        >
          <Radar className="h-3.5 w-3.5" aria-hidden="true" /> Scanning in progress
        </motion.span>

        <div className="relative mt-8 min-h-[120px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Active.icon className="mx-auto h-10 w-10 text-volt" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                {Active.label}
              </h2>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8">
          <div className="relative h-4 border-2 border-white/20 bg-ink-900">
            <motion.div
              className="absolute inset-y-0 left-0 bg-volt shadow-glow"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4 }}
              aria-hidden="true"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/40 sm:flex-nowrap sm:justify-between">
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-acid" aria-hidden="true" />
              querying registries
            </span>
            <span>{Math.round(progress)}%</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-volt" aria-hidden="true" />
              rdap · whois · dns
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest">
          <span className="border border-white/15 bg-ink-900 px-2 py-1 text-white/50">
            <span className="text-volt">127</span> domains queued
          </span>
          <span className="border border-white/15 bg-ink-900 px-2 py-1 text-white/50">
            <span className="text-acid">17</span> tlds
          </span>
          <span className="border border-white/15 bg-ink-900 px-2 py-1 text-white/50">
            cache-warm
          </span>
        </div>

        <div className={cn("mt-8 mx-auto max-w-xl")}>
          <SearchBar size="sticky" onSubmit={onSearch} loading />
        </div>
      </div>
    </section>
  );
}