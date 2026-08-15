"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  title,
  className,
  center,
}: {
  kicker: string;
  title: React.ReactNode;
  className?: string;
  center?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn("relative", center && "text-center", className)}
    >
      <span className="sticker border-ink-950 bg-volt text-ink-950 shadow-brutal-soft">
        {kicker}
      </span>
      <h2 className="mt-4 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
        {title}
      </h2>
    </motion.div>
  );
}