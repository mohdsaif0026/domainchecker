import type { TldInfo } from "./types";

export const SUPPORTED_TLDS: TldInfo[] = [
  { ext: "com", label: ".com", quality: 10, priceUsd: 11, category: "global" },
  { ext: "io", label: ".io", quality: 9, priceUsd: 40, category: "tech" },
  { ext: "ai", label: ".ai", quality: 9, priceUsd: 85, category: "tech" },
  { ext: "dev", label: ".dev", quality: 8, priceUsd: 14, category: "tech" },
  { ext: "app", label: ".app", quality: 8, priceUsd: 14, category: "app" },
  { ext: "co", label: ".co", quality: 7, priceUsd: 30, category: "cc" },
  { ext: "in", label: ".in", quality: 7, priceUsd: 9, category: "indian" },
  { ext: "org", label: ".org", quality: 7, priceUsd: 10, category: "global" },
  { ext: "net", label: ".net", quality: 6, priceUsd: 12, category: "global" },
  { ext: "me", label: ".me", quality: 6, priceUsd: 16, category: "cc" },
  { ext: "tech", label: ".tech", quality: 5, priceUsd: 45, category: "tech" },
  { ext: "pro", label: ".pro", quality: 5, priceUsd: 13, category: "global" },
  { ext: "cloud", label: ".cloud", quality: 5, priceUsd: 35, category: "tech" },
  { ext: "store", label: ".store", quality: 4, priceUsd: 30, category: "niche" },
  { ext: "online", label: ".online", quality: 3, priceUsd: 22, category: "niche" },
  { ext: "site", label: ".site", quality: 3, priceUsd: 12, category: "niche" },
  { ext: "xyz", label: ".xyz", quality: 2, priceUsd: 2, category: "niche" },
];

export const TLD_MAP: Record<string, TldInfo> = Object.fromEntries(
  SUPPORTED_TLDS.map((t) => [t.ext, t])
);

export const EXTENSIONS = SUPPORTED_TLDS.map((t) => t.ext);

/** Brand-building prefixes, ranked by strength */
export const PREFIXES = [
  "get",
  "try",
  "use",
  "go",
  "join",
  "my",
  "hey",
  "build",
];

/** Brand-building suffixes, ranked by strength */
export const SUFFIXES = [
  "labs",
  "lab",
  "hq",
  "stack",
  "hub",
  "studio",
  "cloud",
  "dev",
  "ai",
  "tech",
  "digital",
  "app",
  "box",
  "ly",
  "fy",
  "io",
  "base",
  "core",
  "ify",
];

/** Modifiers used only when the root is a single word (short/weak roots) */
export const STRONG_PREFIXES = ["get", "try", "use", "go", "join"];

export const PRICE_PAIRS: Record<string, number> = {
  com: 11,
  io: 40,
  ai: 85,
  dev: 14,
  app: 14,
  co: 30,
  in: 9,
  org: 10,
  net: 12,
  me: 16,
  tech: 45,
  pro: 13,
  cloud: 35,
  store: 30,
  online: 22,
  site: 12,
  xyz: 2,
};

export const MIN_ROOT_LENGTH = 2;
export const MAX_ROOT_LENGTH = 16;
export const MAX_GENERATED = 127;

/** slangs / filler words that produce meaningless names */
export const BLOCKED_ROOTS = new Set([
  "www",
  "api",
  "app",
  "get",
  "try",
  "use",
  "my",
  "go",
  "join",
  "domain",
  "domains",
  "website",
  "site",
  "com",
  "net",
  "org",
  "admin",
  "login",
  "test",
  "demo",
  "new",
  "best",
  "free",
]);

export const BLOCKED_SUFFIX_COMBOS = new Set([
  "labslabs",
  "lablab",
  "hqhq",
  "techtech",
  "aiai",
  "devdev",
  "appapp",
  "cloudcloud",
  "stackstack",
  "studiostream",
  "studiolabs",
  "labstudio",
  "hqdev",
]);

export const REGISTRAR_BOOTSTRAP_URL =
  process.env.RDAP_BOOTSTRAP_URL ?? "https://data.iana.org/rdap/dns.json";

export const HTTP_TIMEOUT_MS = 7000;
export const MAX_ATTEMPTS = 2;
export const RETRY_BASE_DELAY_MS = 350;

export const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX ?? 40);
export const RATE_LIMIT_WINDOW_MS = Number(
  process.env.RATE_LIMIT_WINDOW_MS ?? 60000
);
export const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS ?? 60 * 60 * 1000);
export const CACHE_MAX_ENTRIES = 5000;
export const CHECK_CONCURRENCY = 15;

export const STATIC_PRICING_HINT: Record<string, number> = PRICE_PAIRS;