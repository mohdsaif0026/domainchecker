import {
  BLOCKED_ROOTS,
  BLOCKED_SUFFIX_COMBOS,
  MAX_GENERATED,
  MAX_ROOT_LENGTH,
  MIN_ROOT_LENGTH,
  PREFIXES,
  STRONG_PREFIXES,
  SUFFIXES,
  SUPPORTED_TLDS,
} from "./constants";

export interface NormalizedInput {
  raw: string;
  root: string;
  normalized: string;
  words: string[];
  short: boolean;
}

/**
 * Normalize arbitrary user input into a clean single-word brand root.
 * Handles spaces, camelCase, kebab-case, underscores, digits.
 */
export function normalizeInput(input: string): NormalizedInput {
  const raw = input.trim();
  const cleaned = raw
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9\s.-]/g, "");

  // Split into words from spaces, hyphens, dots
  const words = cleaned
    .split(/[\s.]+/)
    .flatMap((w) => w.split("-"))
    .map((w) => w.trim())
    .filter(Boolean);

  const root = words.join("");
  const valid = root.length >= MIN_ROOT_LENGTH && root.length <= MAX_ROOT_LENGTH;

  return {
    raw,
    root: valid ? root : "yourbrand",
    normalized: valid ? root : "yourbrand",
    words,
    short: words.length <= 1 && root.length <= 7,
  };
}

function isVowel(c: string) {
  return "aeiou".includes(c);
}

/** estimate how pronounceable a string is 0..1 */
export function pronounceability(s: string): number {
  if (s.length === 0) return 0;
  const chars = s.split("");
  let vowelRuns = 0;
  let consonantRuns = 0;
  let score = 0;

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const v = isVowel(c);
    // penalty for long consonant clusters
    if (i > 0 && !v && !isVowel(chars[i - 1])) consonantRuns++;
    else consonantRuns = 0;
    if (consonantRuns > 2) score -= 0.12;

    if (i > 0 && v && isVowel(chars[i - 1])) vowelRuns++;
    else vowelRuns = 0;
    if (vowelRuns > 1) score -= 0.08;
  }

  const hasVowel = chars.some(isVowel);
  if (!hasVowel) score -= 0.5;
  // common double letters reduce flow
  if (/(ll|ss|ee|tt|rr)/.test(s)) score -= 0.05;
  // ends on a vowel sounds friendlier
  if (isVowel(chars[chars.length - 1])) score += 0.08;
  // starts with a hard consonant feels punchy
  if (!isVowel(chars[0]) && chars[0] !== "x" && chars[0] !== "z") score += 0.05;

  // normalize into 0..1 range around a positive baseline
  return Math.max(0, Math.min(1, 0.55 + score));
}

export interface GeneratedDomain {
  domain: string;
  label: string;
  extension: string;
  /** how the name was constructed — influences keyword score */
  keywords: string[];
  type: "exact" | "prefix" | "suffix" | "root";
}

/** Build the ordered list of candidate full domain names. */
export function generateDomains(input: string): GeneratedDomain[] {
  const { root, words, short } = normalizeInput(input);
  const out: GeneratedDomain[] = [];
  const seen = new Set<string>();

  const push = (d: GeneratedDomain) => {
    const key = d.domain;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(d);
  };

  const allTlds = SUPPORTED_TLDS.map((t) => t.ext);

  // 1. Exact root across every TLD (only if root is reasonably sized)
  if (root.length <= 14) {
    for (const ext of allTlds) {
      push({
        domain: `${root}.${ext}`,
        label: root,
        extension: ext,
        keywords: words,
        type: "exact",
      });
    }
  }

  // 2. Priority TLD shortlist for prefix/suffix variants (keeps volume sane).
  //    `.co` is excluded: it has no working public RDAP/WHOIS from most
  //    networks, so its status can't be verified — keep it to the exact-root
  //    set below instead of flooding results with "unable to verify".
  const variantTlds = ["com", "io", "ai", "in", "dev", "app", "tech"];

  // 3. Prefix + root (strong prefixes only for short roots)
  const prefixes = short ? STRONG_PREFIXES : PREFIXES;
  for (const p of prefixes) {
    const label = `${p}${root}`;
    if (label.length > 16) continue;
    for (const ext of variantTlds) {
      push({
        domain: `${label}.${ext}`,
        label,
        extension: ext,
        keywords: [...words, p],
        type: "prefix",
      });
    }
  }

  // 4. Root + suffix
  for (const s of SUFFIXES) {
    const label = `${root}${s}`;
    if (label.length > 16) continue;
    if (BLOCKED_SUFFIX_COMBOS.has(label)) continue;
    for (const ext of variantTlds) {
      push({
        domain: `${label}.${ext}`,
        label,
        extension: ext,
        keywords: [...words, s],
        type: "suffix",
      });
    }
  }

  // 5. Root + root (two-word combos from the input), e.g. "saif" + "tech"
  if (words.length === 2 && root.length <= 14) {
    const [a, b] = words;
    for (const ext of variantTlds) {
      push({
        domain: `${a}${b}.${ext}`,
        label: `${a}${b}`,
        extension: ext,
        keywords: words,
        type: "root",
      });
    }
  }

  // 6. If input was a single short word, add a couple of smart merges
  //    e.g. "next" + "tech" -> "nexttech", "nextlabs"
  if (short && root.length >= 3) {
    const mergers = ["tech", "labs", "hub", "stack", "hq"];
    for (const m of mergers) {
      const label = `${root}${m}`;
      if (label.length > 16) continue;
      for (const ext of ["com", "io", "ai", "in"]) {
        push({
          domain: `${label}.${ext}`,
          label,
          extension: ext,
          keywords: [...words, m],
          type: "suffix",
        });
      }
    }
  }

  // Cut to budget — keep variety across types & TLDs
  const budgeted = out.slice(0, MAX_GENERATED);
  return budgeted;
}

/** Generate creative alternative brand ideas (name + where it might fit). */
export function generateAlternatives(input: string): string[] {
  const { root, words, short } = normalizeInput(input);
  const ideas = new Set<string>([root]);

  const stems = short ? [...words, root] : words.length > 0 ? words : [root];

  for (const stem of stems) {
    if (!stem || BLOCKED_ROOTS.has(stem)) continue;
    for (const p of PREFIXES) {
      const name = `${p}${stem}`;
      if (name.length <= 14) ideas.add(name);
    }
    for (const s of SUFFIXES) {
      const name = `${stem}${s}`;
      if (name.length <= 14 && !BLOCKED_SUFFIX_COMBOS.has(name)) ideas.add(name);
    }
    // vowel-play alternates: e.g. tech -> techo, tek
    ideas.add(`${stem}o`);
    if (stem.endsWith("o")) ideas.add(stem.slice(0, -1));
    ideas.add(`${stem}ly`);
    ideas.add(`${stem}ify`);
  }

  // dedupe, filter spam, keep the strong ones
  const arr = Array.from(ideas).filter((i) => {
    if (i.length < 2 || i.length > 14) return false;
    if (BLOCKED_ROOTS.has(i)) return false;
    if (/^(.)\1{2,}$/.test(i)) return false; // aaa, bbb
    return true;
  });

  // deterministic shuffle-ish ranking: prefer pronounceable + short
  return arr
    .sort((a, b) => {
      const pa = pronounceability(a);
      const pb = pronounceability(b);
      return pb - pa;
    })
    .slice(0, 50);
}