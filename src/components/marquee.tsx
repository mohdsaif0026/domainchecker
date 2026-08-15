import { cn } from "@/lib/utils";

const ROW_ONE = [
  "saiftech.com",
  "getyourname.in",
  ".AI",
  "BRANDABLE",
  "nextai.io",
  "REGISTERED",
  "devhub.dev",
  "AVAILABLE",
];

const ROW_TWO = [
  "FIND YOUR NEXT DOMAIN",
  "BUILD A BRAND",
  "SCORE 94/100",
  "nextai.io",
  "EST. 2026",
  "devhub.dev",
  "saiftech.com",
  "getyourname.in",
];

function RowOneItem({ word }: { word: string }) {
  const filled = word === word.toUpperCase() && word !== ".AI";
  return (
    <span className="flex items-center gap-4 pr-4 sm:gap-8 sm:pr-8">
      <span
        className={cn(
          "whitespace-nowrap font-display text-2xl font-extrabold uppercase tracking-tight sm:text-5xl",
          filled ? "bg-volt px-2 py-0.5 text-ink-950 sm:px-3 sm:py-1" : "text-outline"
        )}
      >
        {word}
      </span>
      <span className="text-xl text-volt sm:text-2xl" aria-hidden="true">
        ✦
      </span>
    </span>
  );
}

function RowTwoItem({ word }: { word: string }) {
  return (
    <span className="flex items-center gap-5 pr-5 sm:gap-10 sm:pr-10">
      <span className="text-outline-faint whitespace-nowrap font-display text-2xl font-extrabold uppercase tracking-tight sm:text-5xl">
        {word}
      </span>
      <span className="text-base text-neon-cyan/40 sm:text-xl" aria-hidden="true">
        ◆
      </span>
    </span>
  );
}

export default function Marquee() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y-2 border-white/10 bg-ink-900 py-4 sm:py-6"
    >
      <div className="marquee-track mb-4">
        <RowOne strip={ROW_ONE} />
        <RowOne strip={ROW_ONE} />
      </div>
      <div className="marquee-track-reverse">
        <RowTwo strip={ROW_TWO} />
        <RowTwo strip={ROW_TWO} />
      </div>
    </div>
  );
}

function RowOne({ strip }: { strip: string[] }) {
  return (
    <span className="flex shrink-0 items-center">
      {strip.map((word) => (
        <RowOneItem key={word} word={word} />
      ))}
    </span>
  );
}

function RowTwo({ strip }: { strip: string[] }) {
  return (
    <span className="flex shrink-0 items-center">
      {strip.map((word) => (
        <RowTwoItem key={word} word={word} />
      ))}
    </span>
  );
}
