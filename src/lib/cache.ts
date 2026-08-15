import { promises as fs } from "fs";
import path from "path";
import { CACHE_MAX_ENTRIES, CACHE_TTL_MS } from "./constants";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const DISK_CACHE_DIR = path.join(process.cwd(), ".cache");

/**
 * In-memory TTL cache with LRU-style eviction plus an optional
 * disk-backed layer so results survive between cold starts in dev.
 */
export class TtlCache<T> {
  private map = new Map<string, CacheEntry<T>>();
  private diskKey: string;

  constructor(diskKey: string) {
    this.diskKey = diskKey;
  }

  private clean() {
    const now = Date.now();
    for (const [k, e] of this.map) {
      if (e.expiresAt < now) this.map.delete(k);
    }
    while (this.map.size > CACHE_MAX_ENTRIES) {
      const oldest = this.map.keys().next().value;
      if (oldest === undefined) break;
      this.map.delete(oldest);
    }
  }

  get(key: string): T | undefined {
    this.clean();
    const e = this.map.get(key);
    if (!e) return undefined;
    if (e.expiresAt < Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    // re-insert to mark recently used (approximate LRU)
    this.map.delete(key);
    this.map.set(key, e);
    return e.value;
  }

  set(key: string, value: T, ttlMs = CACHE_TTL_MS) {
    this.clean();
    this.map.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  async hydrateFromDisk() {
    try {
      const raw = await fs.readFile(
        path.join(DISK_CACHE_DIR, `${this.diskKey}.json`),
        "utf8"
      );
      const parsed = JSON.parse(raw) as Record<string, CacheEntry<T>>;
      const now = Date.now();
      for (const [k, e] of Object.entries(parsed)) {
        if (e.expiresAt > now) this.map.set(k, e);
      }
    } catch {
      /* no disk cache yet — fine */
    }
  }

  async persistToDisk() {
    try {
      await fs.mkdir(DISK_CACHE_DIR, { recursive: true });
      const obj: Record<string, CacheEntry<T>> = {};
      for (const [k, e] of this.map) obj[k] = e;
      await fs.writeFile(
        path.join(DISK_CACHE_DIR, `${this.diskKey}.json`),
        JSON.stringify(obj),
        "utf8"
      );
    } catch {
      /* non-fatal */
    }
  }
}

/**
 * Debounce-friendly tiny helper for string hashing (domain keys).
 */
export function simpleHash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}