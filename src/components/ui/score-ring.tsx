"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScoreRingProps {
  value: number;
  size?: number;
  label?: string;
  ariaLabel?: string;
  className?: string;
  color?: string;
}

const COLOR_MAP: Record<string, string> = {
  volt: "#E8FF3A",
  acid: "#39FF88",
  purple: "#B967FF",
  cyan: "#3FE0FF",
  red: "#FF4D5E",
};

/**
 * Animated circular brand-score indicator.
 */
export function ScoreRing({
  value,
  size = 88,
  label = "Brand Score",
  ariaLabel,
  className,
  color = "volt",
}: ScoreRingProps) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const colorValue = COLOR_MAP[color] ?? color;

  const statusColor =
    clamped >= 80 ? "#E8FF3A" : clamped >= 60 ? "#39FF88" : clamped >= 40 ? "#FFC94D" : "#FF4D5E";

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? `${label}: ${clamped} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={statusColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (clamped / 100) * c }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          style={{ filter: `drop-shadow(0 0 6px ${colorValue}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="font-display text-xl font-extrabold leading-none"
          style={{ color: statusColor }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 15 }}
        >
          {clamped}
        </motion.span>
        {label && (
          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-white/40">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}