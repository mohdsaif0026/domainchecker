"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent, FormEvent, KeyboardEvent } from "react";
import { motion, useAnimate } from "framer-motion";
import { Search, Loader2, Trash2, CornerDownLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSearchHistory } from "@/lib/hooks";

type SearchBarSize = "hero" | "sticky" | "compact";

interface SearchBarProps {
  onSubmit: (q: string) => void;
  defaultValue?: string;
  size?: SearchBarSize;
  loading?: boolean;
}

const SIZE_STYLES: Record<SearchBarSize, { input: string; button: string; wrapper: string }> = {
  hero: {
    wrapper: "flex-col gap-3 sm:flex-row",
    input: "h-auto px-4 py-4 pr-12 text-lg sm:px-5 sm:py-5 sm:pr-14 sm:text-2xl",
    button: "w-full px-6 py-4 text-sm sm:w-auto sm:px-8 sm:py-5 sm:text-base",
  },
  sticky: {
    wrapper: "flex-col gap-2 sm:flex-row",
    input: "h-12 px-4 pr-12 text-base",
    button: "w-full px-6 py-3 text-xs sm:w-auto",
  },
  compact: {
    wrapper: "flex-col gap-2 sm:flex-row",
    input: "h-10 px-3 pr-10 text-sm",
    button: "w-full px-4 py-2.5 text-[10px] sm:w-auto",
  },
};

const QUERY_RE = /^[a-z0-9][a-z0-9.\-\s]*$/i;

export default function SearchBar({
  onSubmit,
  defaultValue = "",
  size = "hero",
  loading = false,
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { history, add, clear } = useSearchHistory();
  const [scope, animate] = useAnimate();

  const close = () => {
    setFocused(false);
    inputRef.current?.blur();
  };

  const doSubmit = (raw: string) => {
    const q = raw.trim();
    if (q.length < 2 || q.length > 24) {
      setError("Keep it 2–24 characters");
      void animate(scope.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.4 });
      return;
    }
    if (!QUERY_RE.test(q)) {
      setError("Letters, numbers, dots, spaces, hyphens only");
      void animate(scope.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.4 });
      return;
    }
    setError(null);
    close();
    add(q);
    onSubmit(q);
  };

  const onFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    doSubmit(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") close();
  };

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 2200);
      return () => clearTimeout(t);
    }
  }, [error]);

  const onWrapBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!wrapRef.current?.contains(e.relatedTarget as Node)) setFocused(false);
  };

  const styles = SIZE_STYLES[size];
  const showHistory = focused && history.length > 0 && !error;

  return (
    <div ref={scope} className="w-full">
      <div
        ref={wrapRef}
        className={cn("relative flex w-full", styles.wrapper)}
        onBlur={onWrapBlur}
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 sm:left-4 sm:h-5 sm:w-5"
            aria-hidden="true"
          />
          <form onSubmit={onFormSubmit} className="relative">
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={onKeyDown}
              placeholder="Enter your brand or domain idea..."
              aria-label="Enter a brand or domain idea"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "search-error" : undefined}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className={cn(
                "w-full border-[3px] border-white/90 bg-ink-900 font-body text-white placeholder-white/30 outline-none transition-shadow",
                size === "hero" && "shadow-brutal-volt",
                size !== "hero" && "shadow-brutal-soft",
                styles.input
              )}
            />
            <span
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 border border-white/15 bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white/50 sm:inline-flex"
              aria-hidden="true"
            >
              {size === "hero" ? (
                <>
                  <CornerDownLeft className="h-3 w-3" /> Enter
                </>
              ) : (
                "⌘K"
              )}
            </span>
          </form>

          {error && (
            <p
              id="search-error"
              role="alert"
              className="absolute -bottom-5 left-1 font-mono text-xs font-bold uppercase tracking-wider text-neon-red"
            >
              {error}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => !loading && doSubmit(value)}
          disabled={loading}
          className={cn(
            "btn-brutal flex-shrink-0",
            styles.button,
            loading && "cursor-not-allowed opacity-60"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Scanning
            </>
          ) : (
            <>
              Search Domains
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>

        <AnimatedHistory
          visible={showHistory}
          history={history}
          onPick={(q) => {
            setValue(q);
            doSubmit(q);
          }}
          onClear={() => {
            clear();
            inputRef.current?.focus();
          }}
        />
      </div>
    </div>
  );
}

function AnimatedHistory({
  visible,
  history,
  onPick,
  onClear,
}: {
  visible: boolean;
  history: string[];
  onPick: (q: string) => void;
  onClear: () => void;
}) {
  return (
    <motion.div
      className="glass-strong absolute left-0 right-0 top-full z-40 mt-3 overflow-hidden"
      initial={false}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      style={{ pointerEvents: visible ? "auto" : "none" }}
      role="listbox"
      aria-label="Recent searches"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-widest text-white/50">
          <Sparkles className="h-3 w-3 text-volt" aria-hidden="true" /> Recent searches
        </span>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search history"
          className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white/40 transition-colors hover:text-neon-red"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" /> Clear
        </button>
      </div>
      <ul className="max-h-56 overflow-y-auto">
        {history.map((q) => (
          <li key={q}>
            <button
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => onPick(q)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left font-mono text-sm text-white/80 transition-colors hover:bg-volt hover:text-ink-950"
            >
              {q}
              <CornerDownLeft className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}