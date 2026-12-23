import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LATEST_REL } from '../../catalog-crawler-bot/bundle.ts';
import { writeJsonAtomic } from '../../catalog-crawler-bot/fsx.ts';
import * as r2 from '../../catalog-crawler-bot/publish-r2.ts';
import * as rust from '../../catalog-crawler-bot/rust.ts';
import * as config from '../config.ts';
import { extractionVersion, pageHash } from '../detail.ts';
import { runPublish } from '../publish.ts';

const crawl = { runId: 'test-run', stage: 'crawl', exitCode: 0, reason: 'queue_empty', pages: 2, errors: 0, blocked: [], detail: { stop: 'done' } };
const live = { bundleId: 'old', sha256: 'old-hash', items: [{ id: 'existing' }] };
const next = { bundleId: 'new', sha256: 'new-hash', items: [{ id: 'existing' }, { id: 'new' }] };
const product = (pd: string, name: string) => ({
  item: { id: pd, name, source: 'daiso', productUrl: `https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=${pd}` },
});
const uploadOk = { ok: true, uploaded: [], message: '' };
const setup = vi.fn((): r2.R2Setup => ({
  enabled: true, config: { endpoint: '', host: '', accessKeyId: '', secretAccessKey: '', bucket: '', prefix: '' },
}));
let home: string;
const path = (file: string) => join(home, file);
const save = (file: string, data: unknown) => writeJsonAtomic(path(file), data);
const status = () => JSON.parse(readFileSync(path('status.json'), 'utf8')) as Record<string, unknown>;
const stop = () => writeFileSync(path('state/STOP'), '');
const pending = () => existsSync(path('publish-pending.json'));

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'zari-publish-'));
  vi.stubEnv('ZARI_HOME', home);
  vi.stubEnv('ZARI_RUN_ID', crawl.runId);
  vi.stubEnv('DEEPSEEK_API_KEY', undefined);
  vi.stubGlobal('fetch', vi.fn<typeof fetch>());
  vi.spyOn(console, 'log').mockImplementation(() => {});
  save('crawl-result.json', crawl);
  save('state/items.json', { items: { '1': product('1', '바구니 10x20x30cm') } });
  vi.spyOn(config, 'loadLive').mockResolvedValue(live);
  vi.spyOn(config, 'readPublicFile').mockImplementation(async (_, rel) => readFileSync(path('out/' + rel)));
  vi.spyOn(rust, 'buildBundle').mockImplementation((items) => {
    const manifest = { bundleId: next.bundleId, sha256: next.sha256, itemCount: items.length };
    return {
      accepted: items.length, codes: [], rejected: [],
      bundleText: JSON.stringify({ items, manifest }), manifestText: JSON.stringify(manifest),
    };
  });
  vi.spyOn(rust, 'reviewBundle').mockImplementation((text) => ({
    ...JSON.parse(text).manifest, codes: [], quarantined: false, snapshot: {}, items: [],
  }));
  vi.spyOn(r2, 'publishBundle').mockResolvedValue(uploadOk);
  setup.mockClear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  rmSync(home, { recursive: true, force: true });
});

describe('publication controls', () => {
  it('rejects a stale run before reading the public baseline', async () => {
    save('status.json', { result: 'published' });
    linkSync(path('status.json'), path('previous.json'));
    vi.stubEnv('ZARI_RUN_ID', 'current');
    expect(await runPublish(true)).toBe(1);
    expect(JSON.parse(readFileSync(path('previous.json'), 'utf8'))).toEqual({ result: 'published' });
    expect(status()).toMatchObject({ runId: 'current', stage: 'publish', exitCode: 1, reasons: ['crawl_run_mismatch'] });
    expect(config.loadLive).not.toHaveBeenCalled();
  });

  it('records fresh OCR conflicts separately and keeps manual dimensions through later ambiguous reads', async () => {
    const published = { width: '10', depth: '20', height: '30', unit: 'cm', rawText: 'manual' };
    vi.mocked(config.loadLive).mockResolvedValue({ ...live, items: [{ id: '1', dimensions: published }] });
    save('state/items.json', { items: { '1': product('1', '함') } });
    save('raw/1.json', { text: 'new' });
    const sourceHash = pageHash('함', 'new');
    const detail = { sourceHash, extractionVersion, ocrDone: true, ocrStatus: 'complete', imgCount: 1, imagesRead: 1, ocr: '외경 100x200x300mm' };
    save('detail/1.json', detail);
    expect(await runPublish(true)).toBe(0);
    expect(status().dimensionReview).toEqual([]);
    save('detail/1.json', { ...detail, ocr: '외경 110x200x300mm' });
    expect(await runPublish(true)).toBe(0);
    expect(status().dimensionReview).toEqual(['1']);
    expect(vi.mocked(rust.buildBundle).mock.calls[1]?.[0][0]).toMatchObject({ dimensions: published });
    const review = () => JSON.parse(readFileSync(path('dimension-review.json'), 'utf8'));
    expect(review()).toMatchObject({ '1': { published, sourceHash, extractionVersion, candidate: { width: '110' } } });
    const conflict = review();
    save('detail/1.json', { ...detail, ocr: '외경 10x20x30' });
    expect(await runPublish(true)).toBe(0);
    expect(review()).toEqual(conflict);
  });

  it('withholds stale detail and compares updated page dimensions with the live item', async () => {
    vi.mocked(config.loadLive).mockResolvedValue({ ...live, items: [
      { id: '1', dimensions: { width: '10', depth: '20', height: '30', unit: 'cm' } },
    ] });
    save('state/items.json', { items: { '1': product('1', '함') } });
    save('detail/1.json', { sourceHash: 'old', vsip: '외경 12x20x30cm' });
    save('raw/1.json', { text: 'new' });
    expect(await runPublish(true)).toBe(0);
    expect(status().dimensionReview).toEqual([]);
    save('raw/1.json', { text: '함 11x20x30cm' });
    expect(await runPublish(true)).toBe(0);
    expect(status().dimensionReview).toEqual(['1']);
  });

  it.each(['stop_file', 'chrome_closed', 'extension_missing', 'error:failed', 'unexpected'])('rejects scheduler exit %s before any public reads', async (reason) => {
    save('crawl-result.json', { ...crawl, reason });
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().result).toBe('not_published');
    expect(config.loadLive).not.toHaveBeenCalled();
    expect(setup).not.toHaveBeenCalled();
  });

  it('refuses a malformed crawl report instead of defaulting its safety counters', async () => {
    save('crawl-result.json', { ...crawl, blocked: null, errors: -1 });
    expect(await runPublish(true)).toBe(1);
    expect(status().reasons).toEqual(['invalid_crawl_result']);
    expect(config.loadLive).not.toHaveBeenCalled();
  });

  it('honors a recorded detail STOP even after file removal', async () => {
    save('crawl-result.json', { ...crawl, detail: { stop: 'stop_file' } });
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().reasons).toEqual(['stop_file']);
    expect(config.loadLive).not.toHaveBeenCalled();
  });

  it('stops before an AI call if STOP appears while loading live data', async () => {
    save('state/items.json', { items: { '1': product('1', '바구니') } });
    save('detail/1.json', { vsip: '가로 10cm 깊이 20cm 높이 30cm' });
    vi.stubEnv('DEEPSEEK_API_KEY', 'test');
    vi.mocked(config.loadLive).mockImplementationOnce(async () => { stop(); return live; });
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().reasons).toEqual(['stop_file']);
    expect(fetch).not.toHaveBeenCalled();
    expect(rust.buildBundle).not.toHaveBeenCalled();
  });

  it('rejects an unreadable live bundle before building or uploading', async () => {
    vi.mocked(config.loadLive).mockRejectedValueOnce(new Error('unavailable'));
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().reasons).toEqual(['live_bundle_unreadable']);
    expect(rust.buildBundle).not.toHaveBeenCalled();
    expect(r2.publishBundle).not.toHaveBeenCalled();
  });

  it('returns success after a validated dry run without reading R2 settings or uploading', async () => {
    expect(await runPublish(true, setup)).toBe(0);
    expect(status()).toMatchObject({ result: 'built_dry_run', publishedBundleId: null });
    expect(existsSync(path('out/' + LATEST_REL))).toBe(true);
    expect(setup).not.toHaveBeenCalled();
    expect(r2.publishBundle).not.toHaveBeenCalled();
    expect(pending()).toBe(false);
  });

  it('fails a rejected dry run', async () => {
    vi.mocked(rust.reviewBundle).mockReturnValueOnce({
      quarantined: true, bundleId: 'new', itemCount: 2, codes: ['checksum_mismatch'], items: [], snapshot: null,
    });
    expect(await runPublish(true)).toBe(1);
    expect(status().result).toBe('not_published');
  });

  it('removes only the known purchase UI inference from unseen Daiso items', async () => {
    const pack = { value: 1, basis: 'confirmed', evidence: '페이지 "1개씩 구매" 기본가' };
    const manual = { ...pack, evidence: '실물 확인' };
    vi.mocked(config.loadLive).mockResolvedValueOnce({ ...live, items: [
      { id: 'a', source: 'daiso', packQuantity: pack, priceText: '1000 KRW' },
      { id: 'b', source: 'daiso', packQuantity: manual },
    ] });
    expect(await runPublish(true)).toBe(0);
    expect(vi.mocked(rust.buildBundle).mock.calls[0]?.[0].slice(1)).toEqual([
      { id: 'a', source: 'daiso', priceText: '1000 KRW' },
      { id: 'b', source: 'daiso', packQuantity: manual },
    ]);
  });

  it('does not use incomplete OCR, ambiguous triples or a cache entry produced by the old parser', async () => {
    const text = '크기 10x20x30cm / 20x30x40cm';
    const hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
    save('dims-cache.json', { '1': { hash, dims: { width: '10', depth: '20', height: '30', unit: 'cm' } } });
    save('state/items.json', { items: { '1': product('1', '함'), '2': product('2', '함'), '3': product('3', '함') } });
    save('detail/1.json', { vsip: text });
    save('detail/2.json', { ocrStatus: 'partial', ocrDone: false, ocr: '크기 10x20x30cm' });
    save('detail/3.json', { ocrStatus: 'complete', ocrDone: true, imgCount: 1, imagesRead: 1, ocr: '외경 1200x300x400mm' });
    expect(await runPublish(true)).toBe(0);
    expect(vi.mocked(rust.buildBundle).mock.calls[0]?.[0]).toMatchObject([
      { id: '3', dimensions: { width: '1200', unit: 'mm' } }, { id: 'existing' },
    ]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps abstention unknown and respects the configured AI call cap', async () => {
    save('pipeline.json', { deepseekMaxCalls: 1 });
    vi.stubEnv('DEEPSEEK_API_KEY', 'test');
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"abstain":true}' } }] }));
    save('state/items.json', { items: { '1': product('1', '통'), '2': product('2', '함') } });
    for (const pd of ['1', '2']) save(`detail/${pd}.json`, { vsip: '가로 10cm 세로 20cm 높이 30cm' });
    expect(await runPublish(true)).toBe(0);
    expect(status()).toMatchObject({ result: 'no_change', deepseekCalls: 1 });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(vi.mocked(rust.buildBundle).mock.calls[0]?.[0]).toEqual(live.items);
  });
});

describe('pointer update and public verification', () => {
  const uploads = () => vi.mocked(r2.publishBundle).mock.calls.flatMap(([, files]) => files.map((f) => f.rel));
  it('checks for STOP between uploads', async () => {
    vi.mocked(r2.publishBundle).mockImplementationOnce(async () => { stop(); return uploadOk; });
    expect(await runPublish(false, setup)).toBe(1);
    expect(uploads()).toEqual(['catalog/v1/new/bundle.json']);
    expect(status().reasons).toEqual(['stop_file']);
  });

  it('does not repoint latest after a STOP or a baseline change during verification', async () => {
    vi.mocked(config.loadLive).mockResolvedValueOnce(live).mockImplementationOnce(async () => { stop(); return live; });
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().reasons).toEqual(['stop_file']);
    expect(uploads()).not.toContain(LATEST_REL);
    expect(pending()).toBe(false);
  });

  it('refuses to overwrite a newer live baseline', async () => {
    vi.mocked(config.loadLive).mockResolvedValueOnce(live).mockResolvedValueOnce(next);
    expect(await runPublish(false, setup)).toBe(1);
    expect(uploads()).not.toContain(LATEST_REL);
    expect(status().reasons).toEqual(['live_baseline_unverified_or_changed']);
  });

  it.each(['unavailable', 'different_id', 'different_hash', 'lost_reply'])('keeps the publication fenced when latest is %s', async (scenario) => {
    const read = vi.mocked(config.loadLive).mockResolvedValueOnce(live).mockResolvedValueOnce(live);
    if (scenario === 'unavailable') read.mockRejectedValueOnce(new Error('unavailable'));
    if (scenario === 'different_id') read.mockResolvedValueOnce({ ...next, bundleId: 'old' });
    if (scenario === 'different_hash') read.mockResolvedValueOnce({ ...next, sha256: 'other' });
    if (scenario === 'lost_reply') {
      vi.mocked(r2.publishBundle).mockResolvedValueOnce(uploadOk).mockResolvedValueOnce(uploadOk).mockResolvedValueOnce({ ...uploadOk, ok: false });
    }
    expect(await runPublish(false, setup)).toBe(1);
    expect(uploads().at(-1)).toBe(LATEST_REL);
    expect(status()).toMatchObject({ result: 'verification_pending', publishedBundleId: null, builtBundleId: 'new' });
    expect(pending()).toBe(true);
    expect(await runPublish(false, setup)).toBe(1);
    expect(status().reasons).toEqual(['previous_publication_unverified']);
    expect(uploads()).toHaveLength(3);
  });

  it('marks only the verified ID and hash published and clears the fence', async () => {
    vi.mocked(config.loadLive).mockResolvedValueOnce(live).mockResolvedValueOnce(live).mockResolvedValueOnce(next);
    expect(await runPublish(false, setup)).toBe(0);
    expect(status()).toMatchObject({ result: 'published', publishedBundleId: next.bundleId });
    expect(pending()).toBe(false);
    expect(uploads()).toEqual(['catalog/v1/new/bundle.json', 'catalog/v1/new/manifest.json', LATEST_REL]);
  });
});

describe('pipeline wrapper', () => {
  it.each(['timeout', 'stale', 'success'])('replaces previous success and checks the current publisher report on %s', (scenario) => {
    mkdirSync(path('node/bin'), { recursive: true });
    save('status.json', { result: 'published', runId: 'old', publishedBundleId: 'old' });
    writeFileSync(path('node/bin/timeout'), `#!/bin/bash
case "$*" in
  *crawl.ts*) cp "$ZARI_HOME/status.json" "$ZARI_HOME/start.json"; exit 0 ;;
esac
cp "$ZARI_HOME/status.json" "$ZARI_HOME/middle.json"
if [ "$SCENARIO" = timeout ]; then exit 124; fi
if [ "$SCENARIO" = stale ]; then ZARI_RUN_ID=old; fi
echo '{"stage":"publish","runId":"'"$ZARI_RUN_ID"'","exitCode":0,"result":"no_change","counts":{"items":1}}' > "$ZARI_HOME/status.json"
`, { mode: 0o700 });
    const run = spawnSync('bash', [join(import.meta.dirname, '../run-pipeline.sh')], {
      env: { PATH: '/usr/bin:/bin', ZARI_HOME: home, SCENARIO: scenario },
    });
    const runId = status().runId;
    expect(runId).not.toBe('old');
    for (const [file, stage] of [['start', 'crawl'], ['middle', 'publish']]) {
      expect(JSON.parse(readFileSync(path(file + '.json'), 'utf8'))).toMatchObject({ stage, runId, result: 'running', exitCode: null });
    }
    expect(run.status).toBe(scenario === 'timeout' ? 124 : scenario === 'success' ? 0 : 1);
    expect(status()).toMatchObject({ stage: 'publish', exitCode: run.status,
      result: scenario === 'success' ? 'no_change' : 'error', durationSec: expect.any(Number) });
    expect(status().publishedBundleId).toBeUndefined();
    if (scenario === 'success') expect(status().counts).toEqual({ items: 1 });
  });

  it.each(['crash', 'stop_file', 'verification_pending', 'publish_timeout'])('reports the pipeline interruption for %s', (scenario) => {
    // Replace timeout with a local stub before the wrapper can invoke any browser or uploader.
    mkdirSync(path('node/bin'), { recursive: true });
    if (scenario === 'verification_pending') save('publish-pending.json', {});
    writeFileSync(path('node/bin/timeout'), `#!/bin/bash
case "$*" in
  *crawl.ts*) touch "$ZARI_HOME/crawl-started"
    if [ "$SCENARIO" = crash ]; then exit 124; fi
    if [ "$SCENARIO" = publish_timeout ]; then exit 0; fi
    touch "$ZARI_HOME/state/STOP" ;;
  *) touch "$ZARI_HOME/publish-started" "$ZARI_HOME/publish-pending.json"; exit 124 ;;
esac
`, { mode: 0o700 });
    const run = spawnSync('bash', [join(import.meta.dirname, '../run-pipeline.sh')], {
      env: { PATH: '/usr/bin:/bin', ZARI_HOME: home, SCENARIO: scenario },
    });
    const timeout = scenario === 'publish_timeout';
    expect(run.status).toBe(scenario === 'crash' || timeout ? 124 : 1);
    expect(existsSync(path('crawl-started'))).toBe(scenario !== 'verification_pending');
    expect(existsSync(path('publish-started'))).toBe(timeout);
    expect(status().result).toBe(scenario === 'verification_pending' || timeout ? 'verification_pending' : 'not_published');
  });
});
