import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { readJson } from '../catalog-crawler-bot/fsx.ts';
import type { Store } from '../catalog-crawler-bot/state.ts';
import { dimsFromPageText, isLegacyPurchasePack, packFromText } from './lib.ts';

export async function withImageDir(task: (dir: string) => Promise<void>): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'zari-img-'));
  try {
    chmodSync(dir, 0o700);
    await task(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

interface ImageResult {
  ocrStatus: 'pending' | 'partial' | 'failed' | 'complete';
  ocrDone: boolean;
  imgCount: number;
  imagesRead: number;
  ocr: string;
}

// Legacy ocrDone meant "requested", including failed and interrupted reads.
export function ocrComplete(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const d = value as Record<string, unknown>;
  return d.ocrStatus === 'complete' && d.ocrDone === true
    && typeof d.imgCount === 'number' && Number.isSafeInteger(d.imgCount) && d.imgCount > 0 && d.imagesRead === d.imgCount
    && typeof d.ocr === 'string' && d.ocr.trim().length > 0;
}

export const extractionVersion = 'evidence-v3';

export function pageHash(name: string, text: string): string {
  return createHash('sha256').update(JSON.stringify([name, text])).digest('hex');
}

export function staleDetail(detail: Record<string, unknown>, hash: string, hasRaw: boolean): boolean {
  return (hasRaw || detail.sourceHash !== undefined) && detail.sourceHash !== hash;
}

export function pendingDetails(home: string, items: Store['items'], live: Record<string, unknown>[], skipIds: string[]) {
  const liveById = new Map(live.map((item) => [item.id, item]));
  const todo: { pd: string; needOcr: boolean; sourceHash: string; lastAttempt: string }[] = [];
  const seen = new Set<string>();
  for (const { item } of Object.values(items)) {
    if (item.source !== 'daiso' || typeof item.productUrl !== 'string' || typeof item.name !== 'string') continue;
    const pd = new URL(item.productUrl).searchParams.get('pdNo') ?? '';
    if (!/^\d+$/.test(pd) || skipIds.includes(pd) || seen.has(pd)) continue;
    const read = (dir: string) => readJson<Record<string, unknown> | null>(join(home, dir, `${pd}.json`), null);
    const prev = liveById.get(item.id);
    const dims = prev?.dimensions as Record<string, unknown> | undefined;
    const pack = prev?.packQuantity as Record<string, unknown> | undefined;
    const raw = read('raw')?.text;
    const text = typeof raw === 'string' ? raw : '';
    const sourceHash = pageHash(item.name, text);
    const detail = read('detail');
    // Legacy detail without a fingerprint needs one refresh once a raw page is available.
    const hasRaw = typeof raw === 'string';
    const refresh = detail
      ? staleDetail(detail, sourceHash, hasRaw) || (detail.sourceHash !== undefined && detail.extractionVersion !== extractionVersion)
      : !!dims?.width && hasRaw;
    const needOcr = (!dims?.width || refresh || !!detail?.sourceHash) && !dimsFromPageText(item.name, text);
    if (!refresh && needOcr) {
      if (ocrComplete(detail) || (!hasRaw && !detail?.sourceHash && ocrComplete(read('imgocr')))) continue;
    } else if (!refresh) {
      if (pack?.basis === 'confirmed' && !isLegacyPurchasePack(pack)) continue;
      if (detail?.status === 200 && Array.isArray(detail.snips)) continue;
      const cached = read('packocr');
      const snips = Array.isArray(cached?.snips) ? cached.snips.filter((s): s is string => typeof s === 'string') : [];
      if (packFromText(item.name, snips, typeof cached?.vsip === 'string' ? cached.vsip : '')) continue;
    }
    seen.add(pd);
    todo.push({ pd, needOcr, sourceHash, lastAttempt: detail ? String(detail.at ?? 'unknown') : '' });
  }
  // Never let the first failed products consume every run's entire detail cap.
  return todo.sort((a, b) => a.lastAttempt.localeCompare(b.lastAttempt));
}

interface ImageJob {
  dir: string;
  images: string[];
  needOcr: boolean;
  deadline: number;
  stopFile: string;
  stopped: () => boolean;
}

export async function readImages(job: ImageJob): Promise<ImageResult> {
  const { dir, images, needOcr, deadline, stopFile, stopped } = job;
  const result: ImageResult = { ocrStatus: 'pending', ocrDone: false, imgCount: images.length, imagesRead: 0, ocr: '' };
  if (!needOcr) return result;
  const text: string[] = [];
  // Keep the image cap, but a truncated set cannot establish a unique size.
  for (const [i, url] of images.slice(0, 12).entries()) {
    if (stopped()) break;
    const file = join(dir, String(i));
    try {
      const code = execFileSync('curl', ['-s', '--max-filesize', '15000000', '-o', file, '-w', '%{http_code}', url],
        { encoding: 'utf8', timeout: Math.max(1, Math.min(60000, deadline - Date.now())) });
      if (stopped()) break;
      if (code === '200') {
        const output = execFileSync('python3', [join(import.meta.dirname, 'ocr.py'), file, stopFile],
          { encoding: 'utf8', timeout: Math.max(1, Math.min(600000, deadline - Date.now())), maxBuffer: 16 << 20 });
        if (stopped()) break;
        if (output.trim()) {
          text.push(`=== img ${i}\n${output}`);
          result.imagesRead += 1;
        }
      }
    } catch {
      // A failed download or OCR process leaves this product eligible on a later run.
    } finally {
      rmSync(file, { force: true });
    }
    if (stopped()) break;
    await wait(2000);
  }
  if (result.imagesRead === images.length && text.length) {
    result.ocrStatus = 'complete';
    result.ocrDone = true;
    result.ocr = text.join('\n');
  } else if (result.imagesRead > 0 && result.imagesRead < images.length) {
    result.ocrStatus = 'partial';
  } else if (!stopped()) {
    result.ocrStatus = 'failed';
  }
  return result;
}
