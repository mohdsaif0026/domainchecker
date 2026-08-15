import { promises as dns } from "dns";
import type { DnsInfo } from "./types";

/**
 * Supporting DNS information. IMPORTANT: absence of DNS records is NOT
 * proof that a domain is available. This data is shown as context only.
 */
export async function lookupDns(domain: string): Promise<DnsInfo> {
  const info: DnsInfo = {
    hasARecords: false,
    hasAaaaRecords: false,
    hasMxRecords: false,
    hasNsRecords: false,
    resolvable: false,
    ns: [],
  };

  const [a, aaaa, mx, ns] = await Promise.allSettled([
    dns.resolve4(domain),
    dns.resolve6(domain),
    dns.resolveMx(domain),
    dns.resolveNs(domain),
  ]);

  info.hasARecords = a.status === "fulfilled" && a.value.length > 0;
  info.hasAaaaRecords = aaaa.status === "fulfilled" && aaaa.value.length > 0;
  info.hasMxRecords = mx.status === "fulfilled" && mx.value.length > 0;

  if (ns.status === "fulfilled" && ns.value.length > 0) {
    info.hasNsRecords = true;
    info.ns = ns.value.slice(0, 4);
  }

  info.resolvable =
    info.hasARecords || info.hasAaaaRecords || info.hasMxRecords || info.hasNsRecords;

  if (a.status === "rejected") {
    const err = a.reason as NodeJS.ErrnoException;
    info.error = err?.code ?? "dns_error";
  }

  return info;
}