import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const TONES = {
  volt: "bg-volt text-ink-950",
  acid: "bg-acid text-ink-950",
  purple: "bg-neon-purple text-white",
  pink: "bg-neon-pink text-ink-950",
  red: "bg-neon-red text-white",
  cyan: "bg-neon-cyan text-ink-950",
  gold: "bg-gold text-ink-950",
  glass: "bg-white/10 text-white",
  outline: "border-2 border-white/25 bg-transparent text-white",
} as const;

export type TagTone = keyof typeof TONES;

export function Tag({
  children,
  tone = "glass",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: TagTone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
        TONES[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}