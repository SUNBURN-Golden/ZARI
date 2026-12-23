import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { statePaths } from '../../catalog-crawler-bot/paths.ts';
import { emptyHost, loadStore, saveStore } from '../../catalog-crawler-bot/state.ts';

const mocks = vi.hoisted(() => ({
  loadLive: vi.fn(async () => ({ items: [] })), runCrawl: vi.fn(), goto: vi.fn(), close: vi.fn(async () => {}),
  execFileSync: vi.fn(),
}));
vi.mock('node:net', () => ({ connect: () => ({ setEncoding() {}, on() {}, destroy() {} }) }));
vi.mock('node:child_process', () => ({ execFileSync: mocks.execFileSync }));
vi.mock('playwright-core', () => ({ chromium: { launchPersistentContext: async () => ({
  route() {}, close: async () => {}, newPage: async () => ({ on() {}, goto: mocks.goto, close: mocks.close }),
}) } }));
vi.mock('../../catalog-crawler-bot/channel.ts', () => ({ SocketChannel: { listen: async () => ({ waitForExtension: () => true, close() {} }) } }));
vi.mock('../../catalog-crawler-bot/scheduler.ts', () => ({ runCrawl: mocks.runCrawl, realClock: {}, applyBlock: vi.fn() }));
vi.mock('../config.ts', async (original) => ({ ...await original<typeof import('../config.ts')>(), loadLive: mocks.loadLive }));

let home: string;
let paths: ReturnType<typeof statePaths>;
beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  home = mkdtempSync(join(tmpdir(), 'zari-crawl-'));
  vi.stubEnv('ZARI_HOME', home);
  vi.stubEnv('ZARI_RUN_ID', 'crawl-test');
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(process, 'exit').mockImplementation((code) => { throw new Error(`exit ${code}`); });
  paths = statePaths(join(home, 'state'));
  const store = loadStore(paths);
  store.hosts['www.daisomall.co.kr'] = {
    ...emptyHost(), robots: { fetchedAt: new Date().toISOString(), status: 200, rules: { rules: [], crawlDelaySec: null } },
  };
  for (const id of ['1', '2']) {
    store.items[id] = { seenAt: '', item: { id, source: 'daiso', name: '바구니', productUrl: `https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=${id}` } };
  }
  saveStore(paths, store);
  writeFileSync(paths.token, '');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(home, { recursive: true, force: true });
});

async function crawl(reason: string) {
  mocks.runCrawl.mockResolvedValue({ reason, pages: 1, itemsStored: 0, queued: 0, blocked: [] });
  await expect(import('../crawl.ts')).rejects.toThrow('exit 0');
  return JSON.parse(readFileSync(join(home, 'crawl-result.json'), 'utf8')) as unknown;
}

it.each(['stop_file', 'chrome_closed', 'extension_missing'])('skips detail collection after %s', async (reason) => {
  expect(await crawl(reason)).toMatchObject({ runId: 'crawl-test', stage: 'crawl', exitCode: 0, reason });
  expect(mocks.loadLive).not.toHaveBeenCalled();
  expect(mocks.goto).not.toHaveBeenCalled();
});

it('records STOP during a detail page and starts no OCR or further navigation', async () => {
  mocks.goto.mockImplementationOnce(async () => {
    writeFileSync(paths.stop, '');
    return { status: () => 200 };
  });
  expect(await crawl('queue_empty')).toMatchObject({ reason: 'stop_file', detail: { todo: 2, stop: 'stop_file' } });
  expect(mocks.close).toHaveBeenCalledOnce();
  expect(mocks.goto).toHaveBeenCalledOnce();
  expect(mocks.execFileSync).not.toHaveBeenCalled();
});

it('records a nonzero exit for an interrupted scheduler', async () => {
  mocks.runCrawl.mockRejectedValueOnce(new Error('interrupted'));
  await expect(import('../crawl.ts')).rejects.toThrow('exit 1');
  expect(JSON.parse(readFileSync(join(home, 'crawl-result.json'), 'utf8'))).toMatchObject({
    runId: 'crawl-test', stage: 'crawl', exitCode: 1, reason: 'error:interrupted',
  });
});
