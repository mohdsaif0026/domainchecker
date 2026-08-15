import { checkMany } from "./checker";
import { generateAlternatives, generateDomains } from "./generator";
import { scoreDomain } from "./scorer";
import type {
  AvailabilityResult,
  IdeaResult,
  IdeasResponse,
  ScoredDomain,
  SearchResponse,
} from "./types";

/** Run a full search: generate -> verify -> score -> aggregate stats. */
export async function runSearch(query: string): Promise<SearchResponse> {
  const started = performance.now();
  const candidates = generateDomains(query);

  const checked: AvailabilityResult[] = await checkMany(
    candidates.map((c) => c.domain),
    undefined,
    { skipDns: true }
  );

  // stitch generation metadata (keywords) onto checked results
  const byDomain = new Map(candidates.map((c) => [c.domain, c]));
  const scored: ScoredDomain[] = checked
    .map((r) => {
      const gen = byDomain.get(r.domain);
      return scoreDomain(
        { ...r, keywords: gen?.keywords ?? [] },
        query.trim().toLowerCase().replace(/[^a-z0-9]/g, "")
      );
    })
    .sort((a, b) => {
      // available first, then by score desc
      if (a.status !== b.status) return a.status === "available" ? -1 : 1;
      return b.score - a.score;
    });

  const available = scored.filter((d) => d.status === "available");
  const registered = scored.filter((d) => d.status === "registered");
  const unknown = scored.filter((d) => d.status === "unknown");

  return {
    query,
    normalized: query.trim().toLowerCase(),
    generated: scored,
    available: available.length,
    registered: registered.length,
    unknown: unknown.length,
    alternatives: generateAlternatives(query),
    stats: computeStats(available),
    checkedAt: Date.now(),
    tookMs: Math.round(performance.now() - started),
  };
}

function computeStats(available: ScoredDomain[]): SearchResponse["stats"] {
  const stats: SearchResponse["stats"] = {};
  if (available.length === 0) return stats;

  const byLength = [...available].sort((a, b) => a.label.length - b.label.length);
  stats.shortestAvailable = byLength[0];

  const coms = available.filter((d) => d.extension === "com");
  stats.bestComAlternative = coms.sort((a, b) => b.score - a.score)[0];

  const ais = available.filter((d) => d.extension === "ai");
  stats.bestAi = ais.sort((a, b) => b.score - a.score)[0];

  const indian = available.filter((d) => ["in", "co", "com"].includes(d.extension));
  stats.bestIndian = indian.sort((a, b) => b.score - a.score)[0];

  const priced = available.filter((d) => d.priceUsd != null);
  stats.cheapest = priced.sort((a, b) => (a.priceUsd ?? 0) - (b.priceUsd ?? 0))[0];

  stats.mostBrandable = [...available].sort((a, b) => b.brandScore - a.brandScore)[0];

  const memScore = (d: ScoredDomain) =>
    d.label.length <= 6 ? d.score : d.score - 15;
  stats.mostMemorable = [...available].sort((a, b) => memScore(b) - memScore(a))[0];

  const startupReady = available.filter((d) =>
    ["io", "ai", "dev", "app", "tech"].includes(d.extension)
  );
  stats.bestStartup = (startupReady.length
    ? startupReady.sort((a, b) => b.score - a.score)
    : [...available].sort((a, b) => b.score - a.score)
  )[0];

  return stats;
}

/** Generate a batch of creative alternative ideas. */
export async function generateIdeas(query: string): Promise<IdeasResponse> {
  const names = generateAlternatives(query);
  const ideas: IdeaResult[] = await Promise.all(
    names.slice(0, 12).map(async (name) => {
      const ext = name.length <= 6 ? "com" : "io";
      const ext2 = name.length <= 6 ? "io" : "com";
      const [r1, r2] = await checkMany(
        [`${name}.${ext}`, `${name}.${ext2}`],
        undefined,
        { skipDns: true }
      );
      const why = pickWhy(name, r1.status, r2.status);
      const toBool = (s: string): boolean | null =>
        s === "available" ? true : s === "registered" ? false : null;
      return {
        name,
        domains: [
          { domain: r1.domain, available: toBool(r1.status) },
          { domain: r2.domain, available: toBool(r2.status) },
        ],
        why,
      };
    })
  );
  return { ideas };
}

function pickWhy(name: string, s1: string, s2: string): string {
  const bits: string[] = [];
  if (s1 === "available" || s2 === "available") bits.push("available right now");
  if (name.length <= 6) bits.push("short & punchy");
  if (name.length <= 8) bits.push("easy to remember");
  if (/ai|io|tech|dev|lab|hub|stack|cloud/i.test(name)) bits.push("startup energy");
  if (bits.length === 0) bits.push("distinctive sound");
  return bits.join(", ");
}