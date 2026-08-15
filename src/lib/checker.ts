import { CACHE_TTL_MS, CHECK_CONCURRENCY, STATIC_PRICING_HINT } from "./constants";
import { TtlCache } from "./cache";
import { lookupDns } from "./dns";
import { checkViaRdap } from "./rdap";
import { checkViaWhois } from "./whois";
import type { AvailabilityResult, VerificationSource } from "./types";

export interface CheckOptions {
  skipDns?: boolean;
}

const resultCache = new TtlCache<AvailabilityResult>("rdap-results");

let hydratePromise: Promise<void> | null = null;

async function ensureHydrated() {
  if (hydratePromise) return hydratePromise;
  hydratePromise = resultCache.hydrateFromDisk().finally(() => {
    hydratePromise = null;
  });
  return hydratePromise;
}

/**
 * Authoritative availability check for ONE domain.
 * Strategy, in order:
 *   1. RDAP against the TLD's OWN registry operator — 404 => available,
 *      200 => registered (never a third-party mirror).
 *   2. WHOIS TCP fallback when RDAP can't answer.
 *   3. DNS = supporting context ONLY (never treated as availability proof).
 */
export async function checkDomain(
  domain: string,
  opts: CheckOptions = {}
): Promise<AvailabilityResult> {
  await ensureHydrated();

  const cached = resultCache.get(domain);
  if (cached) return cached;

  const dot = domain.lastIndexOf(".");
  const label = dot === -1 ? domain : domain.slice(0, dot);
  const ext = dot === -1 ? "" : domain.slice(dot + 1).toLowerCase();

  const base: AvailabilityResult = {
    domain,
    label,
    extension: ext,
    status: "unknown",
    verifiedAt: Date.now(),
    confidence: "low",
    source: "none",
    priceUsd: STATIC_PRICING_HINT[ext] ?? null,
  };

  // RDAP + DNS in parallel (DNS is context only and never decides status)
  const [rdap, dnsInfo] = await Promise.all([
    checkViaRdap(domain, ext),
    opts.skipDns
      ? Promise.resolve(undefined)
      : lookupDns(domain).catch(() => undefined),
  ]);

  let result: AvailabilityResult;
  let source: VerificationSource;
  if (rdap.ok === "available") {
    source = "rdap";
    result = {
      ...base,
      status: "available",
      confidence: "high",
      source,
      sourceDetail: rdap.sourceDetail,
      dns: dnsInfo,
    };
  } else if (rdap.ok === "registered") {
    source = "rdap";
    result = {
      ...base,
      status: "registered",
      confidence: "high",
      source,
      sourceDetail: rdap.sourceDetail,
      registered: rdap.registered,
      dns: dnsInfo,
    };
  } else {
    // RDAP failed — fall back to WHOIS
    const whois = await checkViaWhois(domain, ext).catch(() => ({
      ok: "unknown" as const,
      detail: "whois failed",
    }));
    if (whois.ok === "available") {
      source = "whois";
      result = {
        ...base,
        status: "available",
        confidence: "medium",
        source,
        sourceDetail: whois.detail,
        dns: dnsInfo,
      };
    } else if (whois.ok === "registered") {
      source = "whois";
      result = {
        ...base,
        status: "registered",
        confidence: "medium",
        source,
        sourceDetail: whois.detail,
        registered: whois.registered,
        dns: dnsInfo,
      };
    } else {
      result = {
        ...base,
        status: "unknown",
        confidence: "low",
        source: "none",
        sourceDetail: `${rdap.sourceDetail ?? "rdap failed"}${whois.detail ? `; whois: ${whois.detail}` : ""}`,
        dns: dnsInfo,
      };
    }
  }

  resultCache.set(domain, result, CACHE_TTL_MS);
  return result;
}

/** Run many checks with a concurrency cap and optional progress callback. */
export async function checkMany(
  domains: string[],
  onProgress?: (done: number, total: number, result: AvailabilityResult) => void,
  opts: CheckOptions = {}
): Promise<AvailabilityResult[]> {
  const results = new Array<AvailabilityResult>(domains.length);
  let next = 0;
  let done = 0;

  const worker = async () => {
    while (true) {
      const idx = next++;
      if (idx >= domains.length) return;
      const r = await checkDomain(domains[idx], opts);
      results[idx] = r;
      done++;
      onProgress?.(done, domains.length, r);
    }
  };

  const workers = Array.from(
    { length: Math.min(CHECK_CONCURRENCY, domains.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

export async function flushCacheToDisk() {
  await resultCache.persistToDisk().catch(() => {
    /* non-fatal — disk persistence is best-effort */
  });
}