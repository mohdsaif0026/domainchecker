import net from "net";
import type { RegistrationInfo } from "./types";

/**
 * WHOIS server per TLD, used ONLY as a fallback when RDAP can't answer.
 * Servers that no longer resolve (verified ENOTFOUND) are excluded — .co has
 * no reachable WHOIS from this network either, so it reports "unknown".
 */
const WHOIS_SERVERS: Record<string, string> = {
  com: "whois.verisign-grs.com",
  net: "whois.verisign-grs.com",
  org: "whois.pir.org",
  in: "whois.nixiregistry.in",
  io: "whois.nic.io",
  ai: "whois.nic.ai",
  me: "whois.nic.me",
  xyz: "whois.nic.xyz",
  tech: "whois.nic.tech",
  store: "whois.nic.store",
  online: "whois.nic.online",
  site: "whois.nic.site",
  pro: "whois.nic.pro",
  cloud: "whois.nic.cloud",
};

const NOT_FOUND_PATTERNS = [
  "no match",
  "not found",
  "no data found",
  "no entries found",
  "domain not found",
  "does not exist",
  "status: free",
  "no object found",
  "not been registered",
];

export interface WhoisResponse {
  ok: "available" | "registered" | "unknown";
  registered?: RegistrationInfo;
  detail?: string;
  rawSnippet?: string;
}

function parseDate(value: string): string | undefined {
  const match = value.match(/\d{4}-\d{2}-\d{2}([T\s]\d{2}:\d{2}:\d{2})?/);
  return match?.[0];
}

function parseWhois(raw: string): RegistrationInfo {
  const reg: RegistrationInfo = {};
  const lines = raw.split(/\r?\n/);
  const kv: Record<string, string> = {};
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const k = line.slice(0, idx).trim().toLowerCase();
    const v = line.slice(idx + 1).trim();
    if (v && !kv[k]) kv[k] = v;
  }

  if (kv["registrar"] || kv["sponsoring registrar"]) {
    reg.registrar = kv["registrar"] ?? kv["sponsoring registrar"];
  }
  const regDate = parseDate(kv["creation date"] ?? kv["created"] ?? kv["registration date"]);
  if (regDate) reg.registeredAt = regDate;
  const expDate = parseDate(kv["registry expiry date"] ?? kv["expiry date"] ?? kv["expiration date"]);
  if (expDate) reg.expiresAt = expDate;
  const updDate = parseDate(kv["updated date"] ?? kv["last updated"]);
  if (updDate) reg.updatedAt = updDate;
  if (kv["name server"]) reg.nameServers = kv["name server"].split(/\s+/).filter(Boolean).slice(0, 4);

  return reg;
}

/**
 * Raw WHOIS over TCP:43. Fallback only — RDAP is the primary source.
 * Reduced timeout to 2500ms since this is only a secondary check and the
 * full search needs to complete 127 domains within the 60s API limit.
 */
export function checkViaWhois(
  domain: string,
  ext: string,
  timeoutMs = 2500
): Promise<WhoisResponse> {
  const server = WHOIS_SERVERS[ext];
  if (!server) {
    return Promise.resolve({ ok: "unknown", detail: "no whois server for tld" });
  }

  return new Promise((resolve) => {
    const socket = net.connect({ host: server, port: 43, timeout: timeoutMs });
    let data = "";
    let settled = false;

    const finish = (res: WhoisResponse) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(res);
    };

    socket.setEncoding("utf8");
    socket.setTimeout(timeoutMs);
    socket.on("connect", () => {
      socket.write(`${domain}\r\n`);
    });
    socket.on("data", (chunk: string) => {
      data += chunk;
      if (data.length > 40000 || />>>/i.test(data)) finish(classify(data, domain));
    });
    socket.on("timeout", () => finish({ ok: "unknown", detail: "whois timeout" }));
    socket.on("error", (err) =>
      finish({ ok: "unknown", detail: err instanceof Error ? err.message : "whois error" })
    );
    socket.on("close", () => finish(classify(data, domain)));
  });
}

function classify(data: string, domain: string): WhoisResponse {
  if (!data || data.trim().length < 5) {
    return { ok: "unknown", detail: "empty response" };
  }
  const lower = data.toLowerCase();
  const notFound = NOT_FOUND_PATTERNS.some((p) => lower.includes(p));
  if (notFound) {
    return { ok: "available", detail: "whois: no registration record", rawSnippet: data.slice(0, 300) };
  }
  const hasExpiry = /expir|creation date|created/i.test(lower);
  if (hasExpiry || /registrar/i.test(lower) || /domain name/i.test(lower)) {
    return {
      ok: "registered",
      registered: parseWhois(data),
      detail: "whois: registration record present",
      rawSnippet: data.slice(0, 300),
    };
  }
  return { ok: "unknown", detail: "whois: ambiguous response", rawSnippet: data.slice(0, 300) };
}

export function hasWhoisServer(ext: string): boolean {
  return Boolean(WHOIS_SERVERS[ext]);
}