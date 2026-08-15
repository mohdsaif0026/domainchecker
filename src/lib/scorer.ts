import { TLD_MAP } from "./constants";
import { pronounceability } from "./generator";
import type { AvailabilityResult, ScoredDomain } from "./types";

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

interface ScoreBreakdown {
  brandScore: number;
  lengthScore: number;
  tldScore: number;
  keywordScore: number;
  penalties: string[];
}

/**
 * 0-100 brandability score. Higher is better.
 * Weighted blend of length, pronunciation, memorability,
 * brandability, extension quality, keyword relevance, with
 * hyphen/number/spam penalties.
 */
export function scoreDomain(r: AvailabilityResult, queryRoot: string): ScoredDomain {
  const breakdown = computeScore(r.label, r.extension, queryRoot, r.keywords ?? []);
  const availabilityBonus = r.status === "available" ? 6 : 0;

  const score = clamp(
    Math.round(
      breakdown.brandScore * 0.42 +
        breakdown.lengthScore * 0.16 +
        breakdown.tldScore * 0.22 +
        breakdown.keywordScore * 0.14 +
        availabilityBonus
    ),
    1,
    100
  );

  return {
    ...r,
    keywords: r.keywords ?? [],
    score,
    ...breakdown,
    tags: buildTags(r, breakdown, score),
    priceUsd: r.priceUsd ?? null,
  };
}

function computeScore(
  label: string,
  ext: string,
  queryRoot: string,
  keywords: string[]
): ScoreBreakdown {
  const penalties: string[] = [];
  let brandScore = 50;
  let lengthScore = 50;
  let tldScore = 50;
  let keywordScore = 40;

  // --- Length ---
  const len = label.length;
  if (len <= 4) lengthScore = 100;
  else if (len <= 6) lengthScore = 90;
  else if (len <= 8) lengthScore = 78;
  else if (len <= 10) lengthScore = 60;
  else if (len <= 12) lengthScore = 45;
  else {
    lengthScore = 30;
    penalties.push("Long name");
  }

  // --- Hyphen penalty ---
  if (label.includes("-")) {
    brandScore -= 18;
    penalties.push("Hyphenated");
  }

  // --- Number penalty ---
  const hasDigits = /\d/.test(label);
  if (hasDigits) {
    brandScore -= 12;
    penalties.push("Contains numbers");
  }

  // --- Spam-like patterns ---
  if (/^(get|try|use|buy|best|top|free|cheap|sale|deal)/.test(label)) {
    brandScore -= 6;
    penalties.push("Overused prefix");
  }
  if (/(tech|apps?|solution|systems|group|online|world|city|brand)(tech|apps?|solution|systems|group|online|world|city|brand)$/.test(label)) {
    brandScore -= 8;
    penalties.push("Spammy combo");
  }
  if (/(.)\1{2,}/.test(label)) {
    brandScore -= 8;
    penalties.push("Repeated characters");
  }
  if (/^[0-9]/.test(label) || /^[-_]/.test(label)) {
    brandScore -= 15;
    penalties.push("Bad leading char");
  }

  // --- Pronunciation & memorability ---
  const pron = pronounceability(label);
  brandScore += Math.round(pron * 28);

  const hasVowel = [...label].some((c) => VOWELS.has(c));
  if (!hasVowel) {
    brandScore -= 10;
    penalties.push("No vowels");
  }

  const uniqueRatio =
    new Set(label.split("")).size / Math.max(label.length, 1);
  brandScore += Math.round(uniqueRatio * 12); // distinctive = memorable

  // --- TLD quality ---
  const tld = TLD_MAP[ext];
  tldScore = tld ? tld.quality * 10 : 30;
  if (ext === "com") tldScore = 100;
  else if (ext === "io" || ext === "ai") tldScore = 92;
  else if (ext === "dev" || ext === "app") tldScore = 84;

  // --- Keyword relevance ---
  if (keywords.length > 0) {
    const rootKw = queryRoot;
    const baseMatch = label.startsWith(rootKw.slice(0, 4));
    keywordScore = baseMatch ? 78 : 55;
    if (label === rootKw) keywordScore = 100;
    else if (label.startsWith(rootKw)) keywordScore = 88;
    else if (label.endsWith(rootKw)) keywordScore = 70;
    if (keywords.length > 1) keywordScore += 8;
  } else {
    keywordScore = 60;
  }

  return {
    brandScore: clamp(Math.round(brandScore), 5, 100),
    lengthScore: clamp(lengthScore, 0, 100),
    tldScore: clamp(tldScore, 0, 100),
    keywordScore: clamp(keywordScore, 0, 100),
    penalties,
  };
}

function buildTags(
  r: AvailabilityResult,
  b: ScoreBreakdown,
  score: number
): string[] {
  const tags: string[] = [];
  if (score >= 75) tags.push("Brandable");
  if (r.label.length <= 6) tags.push("Short");
  if (r.label.length >= 12) tags.push("Long");
  if (!/[^a-z]/.test(r.label)) tags.push("Clean");
  if (/[0-9]/.test(r.label)) tags.push("Numeric");
  if (/ai|tech|dev|cloud|io|data/.test(r.label)) tags.push("AI");
  if (/[aeiou]{2}/.test(r.label)) tags.push("Easy to say");
  if (r.extension === "com") tags.push("Premium TLD");
  if (["io", "ai", "dev", "app"].includes(r.extension)) tags.push("Startup-ready");
  if (r.extension === "in") tags.push("India");
  if (b.penalties.length === 0 && r.label.length <= 8) tags.push("Prime");
  if (r.status === "available" && score >= 85) tags.push("Hot Pick");
  return Array.from(new Set(tags)).slice(0, 5);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}