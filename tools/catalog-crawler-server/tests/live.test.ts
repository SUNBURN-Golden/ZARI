import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CatalogBundle } from '../../../apps/web/src/contracts/generated/dto';
import { initSync, reviewCatalogBundle } from '../../../crates/wasm/pkg/zari_wasm.js';
import * as rust from '../../catalog-crawler-bot/rust.ts';
import { loadLive } from '../config.ts';

initSync({ module: readFileSync(new URL('../../../crates/wasm/pkg/zari_wasm_bg.wasm', import.meta.url)) });
const base = 'https://catalog.example';
const text = readFileSync(new URL('../../../tests/fixtures/catalog-collection/golden/bundle.json', import.meta.url), 'utf8');
const { manifest, items } = JSON.parse(text) as CatalogBundle;
const { bundleId, createdAt, itemCount, sha256 } = manifest;
const latest = {
  schemaVersion: 1, bundleId, createdAt, itemCount, sha256, bytes: Buffer.byteLength(text),
  bundlePath: `catalog/v1/${bundleId}/bundle.json`, manifestPath: `catalog/v1/${bundleId}/manifest.json`,
};

function serve(bundle = text, changes: Record<string, unknown> = {}) {
  vi.mocked(fetch)
    .mockResolvedValueOnce(Response.json({ ...latest, bytes: Buffer.byteLength(bundle), ...changes }))
    .mockResolvedValueOnce(new Response(bundle));
}

describe('live catalog baseline', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>());
    // Exercise Rust validation through its local WASM entry point, without spawning Cargo.
    vi.spyOn(rust, 'reviewBundle').mockImplementation((input) => JSON.parse(reviewCatalogBundle(input)) as rust.ReviewResult);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns verified items and the canonical checksum, using UTF-8 file bytes for latest', async () => {
    serve();
    await expect(loadLive(base)).resolves.toEqual({ bundleId, sha256, items });
    expect(rust.reviewBundle).toHaveBeenCalledWith(text);
    expect(vi.mocked(fetch).mock.calls[1]?.[0]).toContain(`${base}/${latest.bundlePath}?`);
  });

  it('honors STOP between reading the pointer and downloading its bundle', async () => {
    serve();
    await expect(loadLive(base, () => true)).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(rust.reviewBundle).not.toHaveBeenCalled();
  });

  it.each([
    { bundlePath: '../other.json' }, { manifestPath: 'other' }, { schemaVersion: 2 },
    { itemCount: 0 }, { itemCount: '9' }, { bytes: 10 * 1024 * 1024 + 1 },
  ])('rejects invalid pointer %j before requesting any bundle', async (changes) => {
    serve(text, changes);
    await expect(loadLive(base)).rejects.toThrow('live_latest_invalid');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    { sha256: 'a'.repeat(64) }, { itemCount: 999 },
    { bytes: latest.bytes + 1 }, { bytes: latest.bytes - 1 },
  ])('refuses inconsistent metadata %j', async (changes) => {
    serve(text, changes);
    await expect(loadLive(base)).rejects.toThrow();
  });

  it('refuses a different bundle ID behind a valid pointer', async () => {
    serve(JSON.stringify({ manifest: { ...manifest, bundleId: 'b-0000000000000000' }, items }));
    await expect(loadLive(base)).rejects.toThrow('live_bundle_mismatch');
  });

  it.for([undefined, null, {}, [], items.slice(1), items.map(() => null)])('never defaults invalid items to an empty baseline %#', async (invalid) => {
    serve(JSON.stringify({ manifest, items: invalid }));
    await expect(loadLive(base)).rejects.toThrow('live_bundle_mismatch');
  });

  it('requires Rust review even if all metadata matches a tampered bundle', async () => {
    serve(text.replace('합성우드', '가상우드'));
    await expect(loadLive(base)).rejects.toThrow('live_review_failed');
  });

  it('does not replace an unavailable bundle with an empty list', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(latest)).mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(loadLive(base)).rejects.toThrow('live_http_404');
  });
});
