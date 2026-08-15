"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { cn, formatPrice, formatRelativeTime } from "@/lib/utils";
import { useCopy, useFavorites } from "@/lib/hooks";
import { ScoreRing } from "@/components/ui/score-ring";
import { Tag } from "@/components/ui/tag";
import type { ScoredDomain } from "@/lib/types";

const scoreColor = (score: number): string =>
  score >= 80 ? "#E8FF3A" : score >= 60 ? "#39FF88" : score >= 40 ? "#FFC94D" : "#FF4D5E";

const CONFIDENCE_DOT: Record<ScoredDomain["confidence"], string> = {
  high: "bg-acid",
  medium: "bg-gold",
  low: "bg-neon-red",
};

const SOURCE_LABEL: Record<ScoredDomain["source"], string> = {
  rdap: "RDAP",
  "rdap-bootstrap": "RDAP",
  whois: "WHOIS",
  none: "N/A",
};

function StatusBadge({ status }: { status: ScoredDomain["status"] }) {
  if (status === "available") {
    return (
      <span className="sticker absolute right-3 top-3 bg-volt text-ink-950 shadow-brutal-soft sm:right-4 sm:top-4">
        Available
      </span>
    );
  }
  if (status === "registered") {
    return (
      <span className="sticker absolute right-3 top-3 border-white/25 bg-white/10 text-white/70 sm:right-4 sm:top-4">
        Registered
      </span>
    );
  }
  return (
    <span className="sticker absolute right-3 top-3 bg-gold text-ink-950 shadow-brutal-soft sm:right-4 sm:top-4">
      Unknown
    </span>
  );
}

export default function DomainCard({
  domain,
  index,
}: {
  domain: ScoredDomain;
  index: number;
}) {
  const { copied, copy } = useCopy();
  const { isFavorite, toggle } = useFavorites();
  const registered = domain.status === "registered";
  const unknown = domain.status === "unknown";
  const favorite = isFavorite(domain.domain);
  const checkUrl = `https://www.namecheap.com/domains/registration/results/?domain=${domain.domain}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.04, 0.6), ease: [0.22, 1, 0.36, 1] }}
      className="card-brutal p-4 sm:p-8"
    >
      <StatusBadge status={domain.status} />

      <div className={cn(registered && "opacity-60 saturate-50")}>
        <header className="flex items-start justify-between gap-3 pr-24 sm:gap-4 sm:pr-24">
          <h3 className="min-w-0 break-all font-display text-lg font-extrabold uppercase leading-none tracking-tight text-white sm:text-4xl">
            {domain.label}
            <span className="text-volt">.{domain.extension}</span>
          </h3>
          <ScoreRing
            value={domain.score}
            size={88}
            color={scoreColor(domain.score)}
            className="hidden flex-shrink-0 sm:block"
          />
        </header>

        {/* Mobile score ring — placed below header to avoid overlap with StatusBadge */}
        <div className="mt-3 flex items-center gap-3 sm:hidden">
          <ScoreRing
            value={domain.score}
            size={56}
            color={scoreColor(domain.score)}
            label=""
            ariaLabel={`Brand Score: ${domain.score} out of 100`}
            className="flex-shrink-0"
          />
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
            Brand Score
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5">
          {domain.tags.map((t) => (
            <Tag key={t} tone="glass">
              {t}
            </Tag>
          ))}
        </div>

        {domain.penalties.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-x-3 font-mono text-[10px] font-bold uppercase tracking-wider text-neon-red/80">
            {domain.penalties.map((p) => (
              <li key={p}>− {p}</li>
            ))}
          </ul>
        )}

        <div className="mt-4 space-y-1.5 font-mono text-xs text-white/70 sm:mt-5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ShieldCheck className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
            Verified {formatRelativeTime(domain.verifiedAt)}
            <span className="border border-white/15 px-1 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
              {SOURCE_LABEL[domain.source]}
            </span>
            <span
              className={cn("h-1.5 w-1.5 rounded-full", CONFIDENCE_DOT[domain.confidence])}
              aria-label={`${domain.confidence} confidence`}
            />
          </p>

          <p>
            Price{" "}
            <span className={cn(domain.status === "available" ? "text-acid" : "text-white/90")}>
              {formatPrice(domain.priceUsd)}
            </span>
          </p>

          {domain.dns ? (
            <p>
              DNS:{" "}
              <span className={domain.dns.resolvable ? "text-acid" : "text-gold"}>
                {domain.dns.resolvable
                  ? "active records"
                  : "no records found (not proof of availability)"}
              </span>
            </p>
          ) : (
            <p>
              DNS: <span className="text-white/40">n/a</span>
            </p>
          )}

          {registered && (
            <>
              <p>
                Registered via{" "}
                <span className="text-white/90">{domain.registered?.registrar ?? "unknown registrar"}</span>
              </p>
              {domain.registered?.expiresAt && (
                <p>
                  Expires{" "}
                  <span className="text-white/90">
                    {new Date(domain.registered.expiresAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </p>
              )}
              <p>
                {domain.registered?.nameServers?.length ?? 0} nameservers
              </p>
            </>
          )}

          {unknown && (
            <p className="flex items-center gap-1.5 text-neon-red/80">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Unable to verify — provider unreachable
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-white/10 pt-4 sm:mt-6 sm:pt-5">
        <a
          href={checkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            registered ? "btn-outline-brutal" : "btn-brutal",
            "flex-1 px-3 py-2.5 text-xs sm:flex-none sm:px-4 sm:py-3"
          )}
        >
          {registered ? "Transfer / Backorder" : "Register"} →
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={() => void copy(domain.domain)}
          aria-label={`Copy ${domain.domain}`}
          className="inline-flex h-10 items-center gap-1.5 border-2 border-white/20 px-3 font-display text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-volt hover:text-volt sm:h-11"
        >
          {copied ? (
            <Check className="h-4 w-4 text-acid" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          type="button"
          onClick={() => toggle(domain.domain)}
          aria-label={favorite ? `Unsave ${domain.domain}` : `Save ${domain.domain}`}
          aria-pressed={favorite}
          className="inline-flex h-10 w-10 items-center justify-center border-2 border-white/20 text-white/70 transition-colors hover:border-neon-pink hover:text-neon-pink sm:h-11 sm:w-11"
        >
          <Heart className={cn("h-5 w-5", favorite && "fill-volt text-volt")} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}