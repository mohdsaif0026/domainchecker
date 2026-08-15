"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const LINKS = [
  { label: "Search", href: "#top" },
  { label: "Scanner", href: "#live-scanner" },
  { label: "Ideas", href: "#ai-ideas" },
  { label: "Intelligence", href: "#domain-intelligence" },
  { label: "How it Works", href: "#how-it-works" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(h > 0 ? y / h : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="glass-strong sticky top-0 z-50 border-b-2 border-white/10">
      <nav
        aria-label="Primary"
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8"
      >
        <a href="#top" className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
          <span className="flex h-9 w-9 items-center justify-center border-2 border-black bg-volt font-display text-base font-extrabold uppercase tracking-tight text-ink-950 shadow-brutal-soft sm:h-10 sm:w-10 sm:text-lg">
            CS
          </span>
          <span className="hidden font-display text-base font-bold uppercase tracking-mega text-white sm:block sm:text-lg">
            CS<span className="text-volt">Domain</span>
          </span>
        </a>

        {/* Desktop nav links */}
        <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="rounded-none px-2.5 py-2 font-display text-[11px] font-bold uppercase tracking-widest text-white/70 transition-colors hover:text-volt xl:px-3 xl:text-xs"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
          <span className="sticker hidden bg-ink-900 text-white shadow-brutal-soft xs:inline-flex sm:inline-flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-acid" />
            </span>
            RDAP Verified
          </span>
          {/* Mobile: compact badge */}
          <span className="flex items-center gap-1.5 rounded-full border-2 border-black bg-ink-900 px-2 py-1 lg:hidden">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-acid" />
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-acid">Live</span>
          </span>
        </div>

        <motion.div
          className="absolute bottom-[-2px] left-0 h-[3px] bg-volt shadow-glow"
          initial={false}
          animate={{ width: `${scrolled * 100}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          aria-hidden="true"
        />
      </nav>
    </header>
  );
}