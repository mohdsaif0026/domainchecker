"use client";

import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp, useInViewOnce } from "@/lib/hooks";
import type { SearchResponse } from "@/lib/types";

function Stat({
  value,
  label,
  inView,
  numberClass,
  labelClass,
  className,
}: {
  value: number;
  label: string;
  inView: boolean;
  numberClass?: string;
  labelClass?: string;
  className?: string;
}) {
  const count = useCountUp(value, 900, inView);
  return (
    <div className={cn("border-2 border-white/10 border-b-8 px-5 py-6 sm:px-8 sm:py-8", className)}>
      <p className={cn("font-display text-5xl font-extrabold uppercase leading-none tracking-tight sm:text-7xl", numberClass)}>
        {count}
      </p>
      <p className={cn("mt-3 font-mono text-[11px] font-bold uppercase tracking-widest", labelClass ?? "text-white/50")}>
        {label}
      </p>
    </div>
  );
}

function AlternativesChip({ count, inView }: { count: number; inView: boolean }) {
  const n = useCountUp(count, 900, inView);
  return (
    <div className="flex items-center gap-4 border-2 border-dashed border-volt/30 px-5 py-4 lg:col-span-12">
      <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center border-2 border-black bg-volt text-ink-950 shadow-brutal-soft">
        <Lightbulb className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="font-display text-4xl font-extrabold text-volt sm:text-5xl">{n}</p>
      <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-white/60">
        Alternative ideas
      </p>
    </div>
  );
}

export default function StatsSummary({ data }: { data: SearchResponse }) {
  const { ref, inView } = useInViewOnce<HTMLDivElement>(0.3);

  return (
    <section
      ref={ref}
      aria-label="Scan summary"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12"
    >
      <Stat
        value={data.generated.length}
        label="Domains analyzed"
        inView={inView}
        className="lg:col-span-4"
      />
      <Stat
        value={data.available}
        label="Available"
        inView={inView}
        numberClass="text-volt sm:text-8xl"
        labelClass="text-volt"
        className="bg-diagonal-stripes-dark border-volt/40 lg:col-span-8"
      />
      <Stat
        value={data.registered}
        label="Registered"
        inView={inView}
        numberClass="text-white/50"
        className="lg:col-span-5"
      />
      <Stat
        value={data.unknown}
        label="Unverified"
        inView={inView}
        numberClass="text-gold"
        labelClass="text-gold"
        className="lg:col-span-7"
      />
      <AlternativesChip count={data.alternatives.length} inView={inView} />
    </section>
  );
}
