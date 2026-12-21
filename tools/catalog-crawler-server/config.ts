// Pipeline settings: <ZARI_HOME>/pipeline.json (all optional; clamped).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundleRel, LATEST_REL } from '../catalog-crawler-bot/bundle.ts';
import { reviewBundle } from '../catalog-crawler-bot/rust.ts';

export interface PipelineConfig {
  categories: string[];
  pagesPerRun: number;
  dailyPerHost: number;
  minIntervalMs: number;
  recrawlDays: number;
  listingRefreshHours: number;
  detailPerRun: number;
  deadlineMinutes: number;
  deepseekMaxCalls: number;
  maxDropRatio: number;
  publicBase: string;
  bucket: string;
  skipIds: string[];
}

export const DEFAULTS: PipelineConfig = {
  categories: ['https://www.daisomall.co.kr/ds/exhCtgr/C208/CTGR_00016'],
  pagesPerRun: 60,
  dailyPerHost: 110,
  minIntervalMs: 30000,
  recrawlDays: 14,
  listingRefreshHours: 20,
  detailPerRun: 25,
  deadlineMinutes: 70,
  deepseekMaxCalls: 20,
  maxDropRatio: 0.2,
  publicBase: '',
  bucket: 'zari-catalog',
  skipIds: [],
};

const n = (v: unknown, d: number, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

export function normalize(raw: Record<string, unknown>): PipelineConfig {
  const cats = Array.isArray(raw.categories) ? raw.categories.filter((c): c is string => typeof c === 'string' && c.startsWith('https://www.daisomall.co.kr/ds/')) : DEFAULTS.categories;
  return {
    categories: cats.length ? cats : DEFAULTS.categories,
    pagesPerRun: n(raw.pagesPerRun, DEFAULTS.pagesPerRun, 1, 100),
    dailyPerHost: n(raw.dailyPerHost, DEFAULTS.dailyPerHost, 1, 300),
    // 30 s is the site's Crawl-delay; never lower.
    minIntervalMs: n(raw.minIntervalMs, DEFAULTS.minIntervalMs, 30000, 600000),
    recrawlDays: n(raw.recrawlDays, DEFAULTS.recrawlDays, 7, 365),
    listingRefreshHours: n(raw.listingRefreshHours, DEFAULTS.listingRefreshHours, 6, 24 * 30),
    detailPerRun: n(raw.detailPerRun, DEFAULTS.detailPerRun, 0, 40),
    deadlineMinutes: n(raw.deadlineMinutes, DEFAULTS.deadlineMinutes, 5, 75),
    deepseekMaxCalls: n(raw.deepseekMaxCalls, DEFAULTS.deepseekMaxCalls, 0, 60),
    maxDropRatio: n(raw.maxDropRatio, DEFAULTS.maxDropRatio, 0, 0.5),
    publicBase: typeof raw.publicBase === 'string' ? raw.publicBase.replace(/\/+$/, '') : '',
    bucket: typeof raw.bucket === 'string' && /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(raw.bucket) ? raw.bucket : DEFAULTS.bucket,
    skipIds: Array.isArray(raw.skipIds) ? raw.skipIds.filter((s): s is string => typeof s === 'string') : [],
  };
}

export const home = (): string => process.env.ZARI_HOME ?? '/opt/zari-crawler';
export function loadPipelineConfig(): PipelineConfig {
  const p = join(home(), 'pipeline.json');
  return normalize(existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as Record<string, unknown>) : {});
}

/** Bound the decoded payload even if the server omits Content-Length. */
export async function readPublicFile(publicBase: string, rel: string, maxBytes: number): Promise<Buffer> {
  const response = await fetch(`${publicBase}/${rel}?t=${Date.now()}`, {
    redirect: 'error', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(30000),
  });
  if (response.status !== 200 || !response.body) throw new Error(`live_http_${response.status}`);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) return Buffer.concat(chunks, bytes);
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new Error('live_file_too_large');
      }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** Only a verified live bundle may serve as the baseline for the item loss gate. */
export async function loadLive(publicBase: string, stopped: () => boolean = () => false): Promise<{ bundleId: string; sha256: string; items: Record<string, unknown>[] } | null> {
  if (!publicBase) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const latest: unknown = JSON.parse(decoder.decode(await readPublicFile(publicBase, LATEST_REL, 4096)));
  if (!isRecord(latest)) throw new Error('live_latest_invalid');
  const { bundleId, bundlePath, sha256, bytes, itemCount } = latest;
  if (latest.schemaVersion !== 1 ||
      typeof bundleId !== 'string' || !/^b-[0-9a-f]{16}$/.test(bundleId) ||
      typeof sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(sha256) ||
      typeof bytes !== 'number' || !Number.isInteger(bytes) || bytes <= 0 || bytes > 10 * 1024 * 1024 ||
      typeof itemCount !== 'number' || !Number.isSafeInteger(itemCount) || itemCount <= 0 ||
      bundlePath !== bundleRel(bundleId, 'bundle.json') ||
      (latest.manifestPath !== undefined && latest.manifestPath !== bundleRel(bundleId, 'manifest.json'))) {
    throw new Error('live_latest_invalid');
  }
  if (stopped()) return null;
  const file = await readPublicFile(publicBase, bundlePath, bytes);
  if (file.length !== bytes) throw new Error('live_length_mismatch');
  const text = decoder.decode(file);
  const bundle: unknown = JSON.parse(text);
  if (!isRecord(bundle) || !isRecord(bundle.manifest) ||
      bundle.manifest.bundleId !== bundleId || bundle.manifest.sha256 !== sha256 ||
      bundle.manifest.itemCount !== itemCount ||
      (latest.createdAt !== undefined && latest.createdAt !== bundle.manifest.createdAt) ||
      !Array.isArray(bundle.items) || bundle.items.length !== itemCount || !bundle.items.every(isRecord)) {
    throw new Error('live_bundle_mismatch');
  }
  // Rust checks the canonical items' checksum and byte count, distinct from the file size above.
  const review = reviewBundle(text);
  if (review.quarantined !== false || review.codes.length || !review.snapshot ||
      review.bundleId !== bundleId || review.itemCount !== itemCount) throw new Error('live_review_failed');
  return { bundleId, sha256, items: bundle.items };
}
