export type AvailabilityStatus = "available" | "registered" | "unknown";

export type VerificationSource =
  | "rdap"
  | "rdap-bootstrap"
  | "whois"
  | "none";

export interface DnsInfo {
  hasARecords: boolean;
  hasAaaaRecords: boolean;
  hasMxRecords: boolean;
  hasNsRecords: boolean;
  resolvable: boolean;
  /** nameservers, if any */
  ns: string[];
  /** error message from resolver when applicable */
  error?: string;
}

export interface RegistrationInfo {
  registrar?: string;
  registeredAt?: string;
  expiresAt?: string;
  updatedAt?: string;
  status?: string[];
  nameServers?: string[];
}

export interface AvailabilityResult {
  domain: string;
  label: string;
  extension: string;
  status: AvailabilityStatus;
  /** timestamp (ms) of the check */
  verifiedAt: number;
  /** how confident we are */
  confidence: "high" | "medium" | "low";
  source: VerificationSource;
  sourceDetail?: string;
  registered?: RegistrationInfo;
  dns?: DnsInfo;
  error?: string;
  /** pricing hint, USD/yr — only when known statically */
  priceUsd?: number | null;
  /** input keywords used to build this domain (from generator) */
  keywords?: string[];
}

export interface ScoredDomain extends AvailabilityResult {
  score: number;
  brandScore: number;
  lengthScore: number;
  tldScore: number;
  keywordScore: number;
  penalties: string[];
  tags: string[];
  keywords: string[];
  priceLabel?: string;
}

export interface SearchResponse {
  query: string;
  normalized: string;
  generated: ScoredDomain[];
  available: number;
  registered: number;
  unknown: number;
  alternatives: string[];
  stats: {
    shortestAvailable?: ScoredDomain;
    bestComAlternative?: ScoredDomain;
    bestAi?: ScoredDomain;
    bestIndian?: ScoredDomain;
    cheapest?: ScoredDomain;
    mostBrandable?: ScoredDomain;
    bestStartup?: ScoredDomain;
    mostMemorable?: ScoredDomain;
  };
  checkedAt: number;
  tookMs: number;
}

export interface IdeaResult {
  name: string;
  domains: { domain: string; available: boolean | null }[];
  why: string;
}

export interface IdeasResponse {
  ideas: IdeaResult[];
}

export interface TldInfo {
  ext: string;
  label: string;
  quality: number;
  /** base registration price USD/yr when known */
  priceUsd?: number;
  category: "global" | "indian" | "tech" | "niche" | "app" | "cc";
}

export interface FilterState {
  status: "all" | "available" | "registered" | "unknown";
  ext: string;
  tag: string;
  sort: "best" | "score" | "shortest" | "extension" | "availability";
}