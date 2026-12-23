import type { CatalogBundle, CatalogSnapshot, CrawledItem } from '../../contracts/generated/dto';
import { readRepository, reviewBundleText, type BundleReviewer } from '../catalog/bundle';
import { configuredR2Base, r2Transport } from '../catalog/r2Transport';

export const R2_BASE = configuredR2Base(import.meta.env.VITE_ZARI_CATALOG_R2_BASE);
export const LOCAL_IMPORT_ALLOWED = import.meta.env.DEV || import.meta.env.MODE === 'test';
const CACHE_DB = 'zari.space.catalog.v1';
interface Cache { base: string; text: string }
async function cacheStore(value?: Cache): Promise<Cache | null> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(CACHE_DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('bundles');
    open.onerror = () => reject(new Error('catalog_cache_unavailable'));
    open.onblocked = () => reject(new Error('catalog_cache_blocked'));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('bundles', value ? 'readwrite' : 'readonly');
      const request = value ? tx.objectStore('bundles').put(value, 'current') : tx.objectStore('bundles').get('current');
      tx.oncomplete = () => { db.close(); resolve(value ?? (request.result as Cache | undefined) ?? null); };
      tx.onabort = tx.onerror = () => { db.close(); reject(new Error('catalog_cache_failed')); };
    };
  });
}
export interface LoadedCatalog {
  snapshot: CatalogSnapshot;
  /** Reviewed bundle items, sent to Rust as the re-validated reference side channel. */
  listings: CrawledItem[];
  createdAt: string;
  cached: boolean;
  cacheFailed: boolean;
}
function reviewedCatalog(text: string, read: Awaited<ReturnType<typeof reviewBundleText>>, cached = false): LoadedCatalog {
  if (read.status !== 'reviewed' || read.review.quarantined || !read.review.snapshot) throw new Error('catalog_invalid');
  // Both fields come from the exact bytes reviewed by Rust, including on fallback.
  const { items, manifest } = JSON.parse(text) as CatalogBundle;
  const snapshot = read.review.snapshot;
  if (!Array.isArray(items) || (!items.length && snapshot.variants.length)) throw new Error('catalog_listings_missing');
  return { snapshot, listings: items, createdAt: manifest.createdAt, cached, cacheFailed: false };
}
export async function localCatalog(text: string, reviewer: BundleReviewer): Promise<LoadedCatalog> {
  if (!LOCAL_IMPORT_ALLOWED) throw new Error('local_import_disabled');
  return reviewedCatalog(text, await reviewBundleText(text, reviewer));
}
export async function loadCatalog(reviewer: BundleReviewer, signal?: AbortSignal): Promise<LoadedCatalog> {
  signal?.throwIfAborted();
  if (!R2_BASE) throw new Error('catalog_not_configured');
  let bundleText = '';
  const transport = r2Transport(R2_BASE, fetch, signal);
  const read = await readRepository(R2_BASE, async (request) => {
    const reply = await transport(request);
    if (request.url.endsWith('/bundle.json') && reply.status === 200) bundleText = reply.text;
    return reply;
  }, reviewer);
  signal?.throwIfAborted();
  if (read.status === 'reviewed' && !read.review.quarantined && read.review.snapshot) {
    const catalog = reviewedCatalog(bundleText, read);
    try { await cacheStore({ base: R2_BASE, text: bundleText }); } catch { catalog.cacheFailed = true; }
    return catalog;
  }
  // A previous R2 snapshot is only a cache, and is revalidated before use.
  const cached = await cacheStore().catch(() => null);
  signal?.throwIfAborted();
  if (cached?.base === R2_BASE) return reviewedCatalog(cached.text, await reviewBundleText(cached.text, reviewer), true);
  throw new Error('catalog_unavailable');
}
