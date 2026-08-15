"use client";

import { motion } from "framer-motion";
import { ArrowDown, Ghost } from "lucide-react";

const EXAMPLES = ["saiftech", "nextai", "cloudstation"];
const TLDS = [".com", ".in", ".ai", ".dev", ".io", ".tech", ".xyz", ".co", ".app"];

export default function EmptyState({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <section className="relative overflow-hidden px-4 py-16 sm:py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-3xl text-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 15 }}
        >
          <span className="sticker border-ink-950 bg-ink-800 text-white/70 shadow-brutal-soft">
            csdomain
          </span>
        </motion.div>

        <h2 className="mt-6 font-display text-6xl font-extrabold uppercase leading-[0.9] tracking-tight sm:text-8xl">
          <span className="text-outline-volt">No Domains</span>{" "}
          <span className="text-volt">Yet</span>
        </h2>

        <p className="mx-auto mt-5 max-w-md font-body text-sm text-white/60 sm:text-base">
          Enter a name above and we'll scan 100+ domain combinations in real time.
        </p>

        <Ghost
          className="mx-auto mt-10 h-20 w-20 animate-float text-volt"
          aria-hidden="true"
        />
        <ArrowDown className="mx-auto mt-3 h-6 w-6 animate-bounce text-volt/70" aria-hidden="true" />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {EXAMPLES.map((ex, i) => (
            <motion.button
              key={ex}
              type="button"
              onClick={() => onSearch(ex)}
              aria-label={`Search for ${ex}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className="sticker cursor-pointer border-ink-950 bg-volt text-ink-950 shadow-brutal-soft transition-transform hover:-translate-y-0.5"
            >
              {ex}
            </motion.button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
          {TLDS.map((t) => (
            <span
              key={t}
              className="border border-white/15 bg-ink-850 px-2 py-0.5 font-mono text-[10px] font-bold text-white/50"
            >
              {t}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
