// Browser phase of the unattended pipeline (run under Xvfb by run-pipeline.sh,
// inside the shared zecbot browser lock). Two steps, one Chrome:
//  1. The repo's crawl scheduler (robots.txt, Crawl-delay >= 30 s, daily cap,
//     block detection with cooldown) driven through the same extension runner.
//  2. Detail pages for missing or changed Daiso evidence: the
//     page's own selPdDtlDesc text and, for size, its detail images OCR'd with
//     tesseract. Images go to a temp dir and are deleted right after reading;
//     only the OCR text is kept.
// Default UA, no proxy, no login, images/media/fonts aborted in the browser.
// Any block signal stops the run; the publish step then refuses to publish.
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { SocketChannel } from '../catalog-crawler-bot/channel.ts';
import { normalizeConfig } from '../catalog-crawler-bot/config.ts';
import { writeJsonAtomic } from '../catalog-crawler-bot/fsx.ts';
import { statePaths } from '../catalog-crawler-bot/paths.ts';
import { robotsAllows } from '../catalog-crawler-bot/robots.ts';
import { applyBlock, realClock, runCrawl } from '../catalog-crawler-bot/scheduler.ts';
import { acquireLock, appendLog, loadStore, saveStore, stopRequested } from '../catalog-crawler-bot/state.ts';
import { handleJob } from '../catalog-extension/lib/runner.js';
import { collectPage, collectRobots } from '../catalog-extension/lib/collector.js';
import { home, loadLive, loadPipelineConfig } from './config.ts';
import { normalCrawlEnd } from './control.ts';
import { extractionVersion, pendingDetails, readImages, withImageDir } from './detail.ts';

const HOME = home();
const started = Date.now();
const cfg = loadPipelineConfig();
const deadline = started + cfg.deadlineMinutes * 60000;
const paths = statePaths(join(HOME, 'state'));
const RAW = join(HOME, 'raw');
const DETAIL = join(HOME, 'detail');
for (const d of [RAW, DETAIL]) mkdirSync(d, { recursive: true });
const log = (line: string) => { appendLog(paths, line); console.log(line); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const result = {
  runId: process.env.ZARI_RUN_ID || randomUUID(), stage: 'crawl', exitCode: 0,
  startedAt: new Date(started).toISOString(), endedAt: '', reason: '', pages: 0, itemsStored: 0, queued: 0, blocked: [] as string[], errors: 0,
  detail: { todo: 0, visited: 0, ocrItems: 0, images: 0, stop: '', reprocess: [] as string[] }, peakMemMB: 0,
};

function stopForFile(): boolean {
  if (result.reason !== 'stop_file' && !stopRequested(paths)) return false;
  result.reason = result.detail.stop = 'stop_file';
  return true;
}

function detailStopped(): boolean {
  if (stopForFile()) return true;
  if (Date.now() >= deadline) result.detail.stop = 'deadline';
  return !!result.detail.stop;
}

if (stopForFile()) {
  saveResult();
  process.exit(0);
}

// The crawl scheduler reads its own config file; keep it in step with pipeline.json.
writeFileSync(paths.config, JSON.stringify({ minIntervalMs: cfg.minIntervalMs, jitterMs: 0, pagesPerRun: cfg.pagesPerRun, dailyPerHost: cfg.dailyPerHost, recrawlDays: cfg.recrawlDays, publishEvery: 0, jobTimeoutMs: 240000 }));
{
  const store = loadStore(paths);
  store.seeds = cfg.categories;
  // Category pages are re-read once per listingRefreshHours to find new products;
  // product pages follow recrawlDays (unchanged products are not revisited daily).
  for (const e of store.queue) {
    if (e.kind === 'listing' && (e.state === 'done' || e.state === 'failed') && e.lastVisitedAt && Date.now() - Date.parse(e.lastVisitedAt) >= cfg.listingRefreshHours * 3600000) e.state = 'pending';
  }
  saveStore(paths, store, ['seeds', 'queue']);
}

const release = acquireLock(paths);
const channel = await SocketChannel.listen(paths);
const context = await chromium.launchPersistentContext(paths.profile, {
  executablePath: process.env.ZARI_CHROME_PATH ?? '/usr/bin/google-chrome', headless: false, viewport: { width: 1280, height: 900 },
  args: ['--no-first-run', '--no-default-browser-check', '--disable-dev-shm-usage', '--blink-settings=imagesEnabled=false'],
});
await context.route('**/*', (route) => (['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.continue()));

async function collect(url: string, kind: string) {
  const page = await context.newPage();
  try {
    if (stopForFile()) throw new Error('stop_file');
    // 'load' can stall on slow third-party scripts; the collector waits for content itself.
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (kind === 'listing') {
      // The category grid renders and lazy-loads after DOMContentLoaded: scroll until the
      // number of product links stops growing (same single page view, no extra navigation).
      await wait(5000);
      let last = -1, stable = 0;
      for (let i = 0; i < 24 && stable < 3; i++) {
        if (stopForFile()) break;
        await page.mouse.wheel(0, 2000);
        await wait(2500);
        const count = await page.evaluate(() => document.querySelectorAll('a[href*="pdNo="]').length).catch(() => 0);
        stable = count > 0 && count === last ? stable + 1 : 0;
        last = count;
      }
      log(`${new Date().toISOString()} listing-scroll links=${last} stable=${stable}`);
      await wait(2000);
    } else await wait(kind === 'robots' ? 1500 : 4000);
    const snap: Record<string, unknown> = await page.evaluate(kind === 'robots' ? collectRobots : collectPage);
    if (snap && snap.status == null && resp) snap.status = resp.status();
    if (kind === 'product' && snap) {
      const id = (new URL(url).searchParams.get('pdNo') ?? '').replace(/\D/g, '');
      const rest = { ...snap };
      delete rest.links;
      if (id) writeJsonAtomic(join(RAW, `${id}.json`), rest);
    }
    return snap;
  } finally { await page.close().catch(() => {}); }
}

// In-process "extension" client over the bot's authenticated Unix socket.
const token = readFileSync(paths.token, 'utf8').trim();
const sock = connect(paths.socket);
sock.setEncoding('utf8');
sock.on('connect', () => { sock.write(`${JSON.stringify({ type: 'auth', token })}\n${JSON.stringify({ type: 'hello', protocol: 1, extension: 'server-playwright' })}\n`); });
let buf = '';
sock.on('data', async (chunk: string) => {
  buf += chunk;
  let at: number;
  while ((at = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, at); buf = buf.slice(at + 1);
    const msg = JSON.parse(line);
    if (msg.type !== 'job') continue;
    sock.write(`${JSON.stringify(await handleJob(msg, { collect, now: () => Date.now() }))}\n`);
  }
});

try {
  if (!(await channel.waitForExtension(30000))) throw new Error('client_not_connected');
  const s = await runCrawl({ paths, config: normalizeConfig(JSON.parse(readFileSync(paths.config, 'utf8'))), channel, clock: realClock,
    log: (l) => { if (/ error /.test(l)) result.errors += 1; log(l); } });
  Object.assign(result, { reason: s.reason, pages: s.pages, itemsStored: s.itemsStored, queued: s.queued, blocked: [...s.blocked] });
  if (!stopForFile() && normalCrawlEnd(s.reason) && !s.blocked.length) await withImageDir(detailPhase);
} catch (e) {
  result.exitCode = 1;
  result.reason = `error:${String(e instanceof Error ? e.message : e).slice(0, 120)}`;
} finally {
  sock.destroy();
  await context.close().catch(() => {});
  await channel.close();
  release();
  stopForFile();
  saveResult();
}
process.exit(result.exitCode);

function saveResult() {
  result.endedAt = new Date().toISOString();
  result.peakMemMB = peakMemMB();
  writeJsonAtomic(join(HOME, 'crawl-result.json'), result);
  log(`${result.endedAt} crawl-phase ${JSON.stringify(result)}`);
}

function peakMemMB(): number {
  try {
    const cg = readFileSync('/proc/self/cgroup', 'utf8').trim().split(':').pop();
    return Math.round(Number(readFileSync(`/sys/fs/cgroup${cg}/memory.peak`, 'utf8')) / 1048576);
  } catch { return 0; }
}

async function detailPhase(dir: string): Promise<void> {
  if (detailStopped()) return;
  const live = await loadLive(cfg.publicBase, detailStopped);
  if (detailStopped()) return;
  if (!live) throw new Error('live_bundle_unreadable');
  const todo = pendingDetails(HOME, loadStore(paths).items, live.items, cfg.skipIds);
  result.detail.todo = todo.length;
  result.detail.reprocess = todo.filter((entry) => entry.lastAttempt).map((entry) => entry.pd);
  const host = 'www.daisomall.co.kr';
  for (const { pd, needOcr, sourceHash } of todo.slice(0, cfg.detailPerRun)) {
    if (detailStopped()) return;
    const st = loadStore(paths);
    const h = st.hosts[host];
    if (!h?.robots || h.disabled || (h.cooldownUntil && Date.parse(h.cooldownUntil) > Date.now())) { result.detail.stop = 'host_paused'; return; }
    const today = new Date().toISOString().slice(0, 10);
    if (h.daily.date !== today) h.daily = { date: today, count: 0 };
    if (h.daily.count >= cfg.dailyPerHost) { result.detail.stop = 'daily_cap'; return; }
    const path = `/pd/pdr/SCR_PDR_0001?pdNo=${pd}`;
    if (!robotsAllows(h.robots.rules, path)) { result.detail.stop = 'robots_disallow'; return; }
    const gap = Math.max(cfg.minIntervalMs, (h.robots.rules.crawlDelaySec ?? 0) * 1000);
    const next = (h.lastRequestAt ? Date.parse(h.lastRequestAt) : 0) + gap;
    if (next > Date.now()) await wait(next - Date.now());
    if (detailStopped()) return;
    h.daily.count += 1;
    h.lastRequestAt = new Date().toISOString();
    h.nextRequestAt = new Date(Date.now() + gap).toISOString();
    saveStore(paths, st, ['hosts']);

    const reqAt = new Date().toISOString();
    const page = await context.newPage();
    let status: number | null = null;
    let body = '', title = '';
    const detail: { desc?: { pdDtlDc?: string; vsipPdDtl?: string } } = {};
    page.on('response', async (r) => {
      if (r.url().includes('/pd/pdr/pdDtl/selPdDtlDesc')) {
        try {
          const data = await r.json() as { data?: { pdDtlDesc?: typeof detail.desc } };
          detail.desc = data?.data?.pdDtlDesc;
        } catch { /* no usable detail */ }
      }
    });
    try {
      if (detailStopped()) return;
      const resp = await page.goto(`https://${host}${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      status = resp?.status() ?? null;
      const t0 = Date.now();
      while (!detail.desc && Date.now() - t0 < 45000) {
        if (detailStopped()) return;
        await wait(2000);
        if (detailStopped()) return;
        await page.mouse.wheel(0, 800).catch(() => {});
      }
      body = await page.evaluate(() => document.body?.innerText ?? '').catch(() => '');
      title = await page.title().catch(() => '');
    } catch (e) { log(`${new Date().toISOString()} detail ${pd} nav-error ${String(e).slice(0, 80)}`); }
    finally { await page.close().catch(() => {}); }
    if (detailStopped()) return;
    result.detail.visited += 1;
    log(`${new Date().toISOString()} detail ${pd} requestedAt=${reqAt} http=${status} desc=${!!detail.desc}`);
    if (status !== 200 || /captcha|access denied|차단|too many requests/i.test(`${title}\n${body.slice(0, 2000)}`)) {
      const s2 = loadStore(paths);
      applyBlock(s2.hosts[host]!, status === 200 ? 'blocked_page' : `http_${status}`, Date.now(), normalizeConfig({}));
      saveStore(paths, s2, ['hosts']);
      result.blocked.push(host); result.detail.stop = 'blocked';
      return;
    }
    const snips = Array.from(body.matchAll(/[^\n]{0,40}(입수|개입|구성|1개씩 구매|세트|\d\s*P\b)[^\n]{0,40}/g)).map((m) => m[0]).slice(0, 40);
    const d = detail.desc ?? {};
    const html = String(d.pdDtlDc ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const imgs = Array.from(html.matchAll(/<img[^>]+src="([^"]+)"/g)).map((m) => m[1]!).filter((u) => /^https:\/\/cdn\.daisomall\.co\.kr\/file\/PD\//.test(u));
    const images = await readImages({ dir, images: imgs, needOcr, deadline, stopFile: paths.stop, stopped: detailStopped });
    result.detail.images += images.imagesRead;
    if (images.ocrDone) result.detail.ocrItems += 1;
    writeJsonAtomic(join(DETAIL, `${pd}.json`), { pd, sourceHash, extractionVersion, at: new Date().toISOString(), status, vsip: d.vsipPdDtl ?? null, snips, ...images });
    result.detail.reprocess = result.detail.reprocess.filter((id) => id !== pd);
    if (needOcr && !images.ocrDone) result.detail.reprocess.push(pd);
    if (detailStopped()) return;
  }
  result.detail.stop ||= todo.length > cfg.detailPerRun ? 'detail_cap' : 'done';
}
