"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import SearchBar from "./search-bar";

const EXAMPLES = ["saiftech", "nextai", "cloudstation", "devhub"];

const KICKERS = [
  { label: "RDAP Verified", bg: "bg-acid text-ink-950", rotate: "-rotate-2" },
  { label: "17+ Extensions", bg: "bg-volt text-ink-950", rotate: "rotate-1" },
  { label: "Real-Time", bg: "bg-neon-purple text-white", rotate: "-rotate-1" },
];

const STATS = [
  { value: "127", label: "domains per search" },
  { value: "17", label: "TLDs checked" },
  { value: "<60s", label: "full scan" },
  { value: "0", label: "guesswork" },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

interface HeroProps {
  onSearch: (q: string) => void;
  loading?: boolean;
}

export default function Hero({ onSearch, loading = false }: HeroProps) {
  const [typed, setTyped] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [pinned, setPinned] = useState<string | null>(null);

  useEffect(() => {
    if (pinned !== null) return;
    const word = EXAMPLES[index % EXAMPLES.length];
    const hold = !deleting && typed === word;
    const tick = hold ? 1200 : deleting ? 45 : 85;
    const t = setTimeout(() => {
      if (hold) {
        setDeleting(true);
      } else if (deleting) {
        const next = word.slice(0, typed.length - 1);
        setTyped(next);
        if (next === "") {
          setDeleting(false);
          setIndex((i) => (i + 1) % EXAMPLES.length);
        }
      } else {
        setTyped(word.slice(0, typed.length + 1));
      }
    }, tick);
    return () => clearTimeout(t);
  }, [typed, deleting, index, pinned]);

  const pick = (example: string) => {
    setPinned(example);
    setTyped(example);
    onSearch(example);
  };

  const shown = pinned ?? typed;

  return (
    <section
      className="bg-grid-faint relative flex min-h-svh flex-col overflow-hidden bg-ink-950"
      aria-label="Domain search hero"
    >
      <Decor />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8"
      >
        <motion.div
          variants={item}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {KICKERS.map((k) => (
            <span
              key={k.label}
              className={cn(
                "sticker shadow-brutal-soft",
                k.bg,
                k.rotate,
                "text-[10px] sm:text-xs"
              )}
            >
              {k.label}
            </span>
          ))}
        </motion.div>

        <motion.h1
          variants={item}
          className="relative mt-6 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tightest sm:mt-8 sm:text-7xl lg:text-[7.5rem]"
        >
          <span className="block text-white">The Domain</span>
          <span className="block whitespace-normal sm:whitespace-nowrap">
            <span className="shimmer-text">You Didn't Know</span>
          </span>
          <span className="relative mt-2 inline-block bg-volt px-4 py-1 text-ink-950 shadow-brutal">
            Was Available<span className="text-ink-950">.</span>
          </span>
          <span className="sticker absolute -right-1 top-[-1.2rem] rotate-6 bg-neon-pink text-ink-950 shadow-brutal-soft sm:right-[-3rem] sm:top-[-2rem]">
            Hot right now
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-xl text-sm text-white/70 sm:mt-8 sm:text-lg"
        >
          Enter a name. Discover available domains. Build a brand.
        </motion.p>

        <motion.div variants={item} className="mt-6 w-full max-w-3xl sm:mt-8">
          <SearchBar onSubmit={onSearch} size="hero" loading={loading} />
        </motion.div>

        <motion.div variants={item} className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-6">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-white/40">
            Try:
          </span>
          {EXAMPLES.map((ex) => {
            const isCurrent = shown === ex;
            return (
              <button
                key={ex}
                type="button"
                onClick={() => pick(ex)}
                className="group inline-flex items-center gap-1.5 rounded-none border border-white/15 px-2 py-1 font-mono text-sm text-white/70 transition-colors hover:border-volt hover:text-volt"
              >
                <span
                  className={cn(
                    "min-w-[1ch] text-left text-volt",
                    isCurrent && "underline decoration-2 underline-offset-4"
                  )}
                >
                  {ex}
                </span>
                {isCurrent && (
                  <span
                    className="inline-block h-4 w-[2px] animate-blink bg-volt"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </motion.div>

        <motion.div
          variants={item}
          className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-2 sm:mt-12 sm:gap-3 sm:grid-cols-4"
        >
          {STATS.map((s) => (
            <div key={s.label} className="glass clip-cut px-3 py-2.5 text-left sm:px-4 sm:py-3">
              <p className="font-display text-xl font-extrabold uppercase text-volt sm:text-2xl">
                {s.value}
              </p>
              <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-white/50 sm:text-[10px]">
                {s.label}
              </p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <p
        className="text-outline-faint pointer-events-none absolute -bottom-2 left-1/2 z-0 -translate-x-1/2 whitespace-nowrap font-display text-3xl font-extrabold uppercase tracking-mega sm:text-7xl"
        aria-hidden="true"
      >
        Find Your Next Domain
      </p>
    </section>
  );
}

function Decor() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block" aria-hidden="true">
      <motion.div
        className="absolute left-[8%] top-[18%] h-24 w-24 border-4 border-volt/30 bg-volt/10"
        style={{ "--float-rot": "12deg" } as CSSProperties}
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[10%] top-[24%] h-32 w-32 border-4 border-acid/30 bg-acid/5"
        style={{ borderRadius: "50%", "--float-rot": "0deg" } as CSSProperties}
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-[16%] bottom-[22%] h-0 w-0 border-y-[40px] border-l-[64px] border-y-transparent border-l-neon-purple/30"
        style={{ "--float-rot": "-8deg" } as CSSProperties}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[18%] bottom-[30%] h-16 w-16 border-2 border-neon-cyan/30 bg-neon-cyan/5"
        style={{ transform: "rotate(45deg)", "--float-rot": "45deg" } as CSSProperties}
        animate={{ y: [0, 14, 0], rotate: [45, 75, 45] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
