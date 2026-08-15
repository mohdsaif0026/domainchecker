import { REGISTRAR_BOOTSTRAP_URL } from "./constants";
import type { RegistrationInfo } from "./types";

export interface RdapResponse {
  ok: "registered" | "available" | "unknown";
  statusCode: number;
  registered?: RegistrationInfo;
  sourceDetail?: string;
}

const UA =
  "CSDomain/1.0 (+https://csdomain.example; domain availability research)";

/**
 * Corrected fallback map — used only when the IANA bootstrap is unavailable.
 * NOTE: every URL here points to the TLD's OWN registry operator, because
 * third-party RDAP mirrors are NOT authoritative (verified false 404s, e.g.
 * google.co). `.co` has no working public RDAP from this network, so it is
 * intentionally absent and will report "unknown" rather than a false result.
 */
const HARDCODED_RDAP: Record<string, string> = {
  com: "https://rdap.verisign.com/com/v1",
  net: "https://rdap.verisign.com/net/v1",
  org: "https://rdap.publicinterestregistry.org/rdap",
  in: "https://rdap.nixiregistry.in/rdap",
  ai: "https://rdap.identitydigital.services/rdap",
  io: "https://rdap.identitydigital.services/rdap",
  me: "https://rdap.identitydigital.services/rdap",
  pro: "https://rdap.identitydigital.services/rdap",
  xyz: "https://rdap.centralnic.com/xyz",
  dev: "https://pubapi.registry.google/rdap",
  app: "https://pubapi.registry.google/rdap",
  tech: "https://rdap.radix.host/rdap",
  store: "https://rdap.radix.host/rdap",
  online: "https://rdap.radix.host/rdap",
  site: "https://rdap.radix.host/rdap",
  cloud: "https://rdap.registry.cloud/rdap",
};

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: ctrl.signal,
      headers: {
        Accept: "application/rdap+json, application/json",
        "User-Agent": UA,
      },
      cache: "no-store",
    });
  } finally {
    clearTimeout(t);
  }
}

// ---- per-registry pacer ------------------------------------------------
// Several registries (Google .dev/.app, Identity Digital) throttle hard when
// hit concurrently. Space requests to the same host so bursts stay under
// their limits while different registries still run in parallel.
const MIN_INTERVAL_MS = 120;
const lastHitByHost = new Map<string, number>();

async function pacedFetch(url: string, timeoutMs: number): Promise<Response> {
  let host = "?";
  try {
    host = new URL(url).host;
  } catch {
    /* ignore */
  }
  const last = lastHitByHost.get(host) ?? 0;
  const wait = Math.max(0, MIN_INTERVAL_MS - (Date.now() - last));
  if (wait > 0) await sleep(wait);
  lastHitByHost.set(host, Date.now());
  return fetchWithTimeout(url, timeoutMs);
}

type BootstrapEntry = [string[], string[]];

let bootstrapPromise: Promise<Map<string, string>> | null = null;
let bootstrapResolved = false;

/** IANA RDAP bootstrap — authoritative TLD -> registry-operator URL map. */
async function getBootstrap(): Promise<Map<string, string>> {
  // Cache the successful result; allow retry on failure so a transient
  // network hiccup at cold-start doesn't permanently disable bootstrap.
  if (bootstrapPromise && bootstrapResolved) return bootstrapPromise;
  // If a fetch is already in flight, reuse it instead of kicking off a
  // duplicate concurrent request to IANA.
  if (bootstrapPromise) return bootstrapPromise;
  bootstrapPromise = (async () => {
    const map = new Map<string, string>();
    try {
      const res = await fetchWithTimeout(REGISTRAR_BOOTSTRAP_URL, 8000);
      if (res.ok) {
        const json = (await res.json()) as { services?: BootstrapEntry[] };
        for (const [tlds, urls] of json.services ?? []) {
          // prefer an https URL; keep the first entry per TLD
          const base = urls.find((u) => u.startsWith("https://")) ?? urls[0];
          if (base) {
            for (const tld of tlds) {
              if (!map.has(tld.toLowerCase())) {
                map.set(tld.toLowerCase(), base.replace(/\/+$/, ""));
              }
            }
          }
        }
      }
      // Mark as resolved once we've attempted a fetch — an empty map is a
      // valid (if unfortunate) result; don't hammer IANA on every call.
      bootstrapResolved = true;
    } catch {
      /* bootstrap failure -> HARDCODED fallback; allow retry next time */
    }
    return map;
  })();
  return bootstrapPromise;
}

/** Resolve the RDAP base URL for a TLD (bootstrap first, then fallback map). */
export async function getRdapBase(ext: string): Promise<string | undefined> {
  try {
    const bootstrap = await getBootstrap();
    const b = bootstrap.get(ext);
    if (b) return b;
  } catch {
    /* fall through */
  }
  return HARDCODED_RDAP[ext];
}

function extractRegistrationInfo(data: any): RegistrationInfo {
  const reg: RegistrationInfo = {};
  const events: any[] = Array.isArray(data?.events) ? data.events : [];
  for (const ev of events) {
    const action = String(ev?.eventAction ?? "").toLowerCase();
    const date = ev?.eventDate;
    if (!date) continue;
    if (action.includes("expiration")) reg.expiresAt = date;
    else if (action.includes("registration")) reg.registeredAt = date;
    else if (action.includes("last changed")) reg.updatedAt = date;
    else if (action.includes("transfer")) reg.updatedAt = date;
  }

  const entities: any[] = Array.isArray(data?.entities) ? data.entities : [];
  const registrar = entities.find((e) =>
    Array.isArray(e?.roles) && e.roles.some((r: string) => r === "registrar")
  );
  if (registrar) {
    const vcard: any[] = Array.isArray(registrar.vcardArray) ? registrar.vcardArray : [];
    const vc = vcard[1] as any[] | undefined;
    if (Array.isArray(vc)) {
      const fn = vc.find((row) => Array.isArray(row) && row[0] === "fn");
      if (fn && typeof fn[3] === "string") reg.registrar = fn[3];
    }
    if (!reg.registrar) {
      const names = vcard
        ?.filter((row: any) => Array.isArray(row) && (row[0] === "fn" || row[0] === "org"))
        .map((row: any) => String(row[3]));
      reg.registrar = names?.[0];
    }
  }

  if (Array.isArray(data?.status)) {
    reg.status = data.status.map(String);
  }
  if (Array.isArray(data?.nameservers)) {
    reg.nameServers = data.nameservers
      .map((ns: any) => ns?.ldhName)
      .filter(Boolean)
      .slice(0, 4);
  }
  return reg;
}

/**
 * Query ONE domain's registration data via RDAP using the FULL domain name
 * (label + TLD) — registries resolve to their zone by full domain.
 * - 404 => no registration object => AVAILABLE
 * - 200 => REGISTERED (with details)
 * - anything else => UNKNOWN
 *
 * 429 (rate-limit) gets up to 2 attempts with exponential backoff — several
 * registries (e.g. Google's .dev/.app) throttle aggressively under concurrency.
 */
export async function checkViaRdap(
  domain: string,
  ext: string,
  timeoutMs = 5000,
  attempts = 2
): Promise<RdapResponse> {
  const baseUrl = await getRdapBase(ext);
  if (!baseUrl) {
    return { ok: "unknown", statusCode: 0, sourceDetail: "no rdap server for tld" };
  }

  let lastErr: unknown = null;
  for (let i = 0; i < attempts; i++) {
    const url = `${baseUrl}/domain/${encodeURIComponent(domain)}`;
    try {
      const res = await pacedFetch(url, timeoutMs);
      if (res.status === 404) {
        return { ok: "available", statusCode: 404, sourceDetail: "RDAP 404 — no registration object" };
      }
      if (res.status === 200) {
        const data = await res.json().catch(() => null);
        return {
          ok: "registered",
          statusCode: 200,
          registered: data ? extractRegistrationInfo(data) : undefined,
          sourceDetail: "RDAP registration object found",
        };
      }
      if (res.status === 429) {
        // exponential backoff: 500ms, 1000ms
        await sleep(700 * Math.pow(2, i));
        lastErr = new Error("rate_limited");
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        return { ok: "unknown", statusCode: res.status, sourceDetail: "rdap access denied" };
      }
      if (res.status >= 500) {
        await sleep(300 * (i + 1));
        lastErr = new Error(`http_${res.status}`);
        continue;
      }
      return { ok: "unknown", statusCode: res.status, sourceDetail: `unexpected ${res.status}` };
    } catch (err) {
      lastErr = err;
      await sleep(250 * (i + 1));
    }
  }
  return {
    ok: "unknown",
    statusCode: 0,
    sourceDetail: lastErr instanceof Error ? lastErr.message : "network_error",
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}