import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeJsonAtomic } from '../../catalog-crawler-bot/fsx.ts';
import { statePaths } from '../../catalog-crawler-bot/paths.ts';
import { stopRequested } from '../../catalog-crawler-bot/state.ts';
import { extractionVersion, pageHash, ocrComplete, pendingDetails, readImages, withImageDir } from '../detail.ts';

const execute = vi.hoisted(() => vi.fn<(program: string, args: string[]) => string>());
vi.mock('node:child_process', () => ({ execFileSync: execute }));
vi.mock('node:timers/promises', () => ({ setTimeout: vi.fn() }));

it('uses a fresh owner-only directory and removes only that directory, even on failure', async () => {
  let first = '';
  await withImageDir(async (dir) => {
    first = dir;
    expect(statSync(dir).mode & 0o777).toBe(0o700);
    const sibling = join(dir, 'keep');
    writeFileSync(sibling, '');
    let second = '';
    await expect(withImageDir(async (other) => {
      second = other;
      expect(other).not.toBe(dir);
      writeFileSync(join(other, 'tile'), '');
      throw new Error('interrupted');
    })).rejects.toThrow('interrupted');
    expect(existsSync(second)).toBe(false);
    expect(existsSync(sibling)).toBe(true);
  });
  expect(existsSync(first)).toBe(false);
});

describe('detail OCR', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'zari-detail-test-'));
    execute.mockReset().mockImplementation((program) => program === 'curl' ? '200' : '외경 10x20x30cm');
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const run = (images: string[], needOcr = true, deadline = Date.now() + 60000) => {
    const paths = statePaths(dir);
    return readImages({ dir, images, needOcr, deadline, stopFile: paths.stop, stopped: () => stopRequested(paths) || Date.now() >= deadline });
  };

  it('only marks a complete image set with usable text done', async () => {
    const success = await run(['one', 'two']);
    expect(success).toMatchObject({ ocrDone: true, ocrStatus: 'complete', imagesRead: 2 });
    expect(ocrComplete(success)).toBe(true);
    expect(ocrComplete({ ...success, imagesRead: 1 })).toBe(false);
    expect(ocrComplete({ ...success, ocr: '' })).toBe(false);
    expect(await run(['one'], false)).toMatchObject({ ocrDone: false, ocrStatus: 'pending' });
    expect(await run([])).toMatchObject({ ocrDone: false, ocrStatus: 'failed' });
    execute.mockReturnValueOnce('200').mockReturnValueOnce('  ');
    expect(await run(['blank'])).toMatchObject({ ocrDone: false, ocrStatus: 'failed' });
    execute.mockReturnValueOnce('200').mockReturnValueOnce('  ');
    expect(await run(['blank', 'two'])).toMatchObject({ ocrDone: false, ocrStatus: 'partial', ocr: '' });
  });

  it('keeps failed downloads and OCR process errors eligible for later runs', async () => {
    execute.mockReturnValueOnce('403').mockImplementationOnce(() => { throw new Error('curl'); });
    expect(await run(['one', 'two'])).toMatchObject({ ocrDone: false, ocrStatus: 'failed', imagesRead: 0, ocr: '' });
    execute.mockReturnValueOnce('200').mockImplementationOnce(() => { throw new Error('OCR'); });
    expect(await run(['one'])).toMatchObject({ ocrDone: false, ocrStatus: 'failed', imagesRead: 0, ocr: '' });
    execute.mockReturnValueOnce('403');
    expect(await run(['one', 'two'])).toMatchObject({ ocrDone: false, ocrStatus: 'partial', imagesRead: 1, ocr: '' });
  });

  it('keeps the 12-image cap and discards partial text', async () => {
    expect(await run(Array<string>(13).fill('one'))).toMatchObject({ ocrStatus: 'partial', imagesRead: 12, ocr: '' });
    expect(execute).toHaveBeenCalledTimes(24);
  });

  it('checks STOP between download and OCR and before another image', async () => {
    execute.mockImplementationOnce((_program, args) => {
      writeFileSync(args[args.indexOf('-o') + 1]!, '');
      writeFileSync(statePaths(dir).stop, '');
      return '200';
    });
    expect(await run(['one', 'two'])).toMatchObject({ ocrStatus: 'pending', ocrDone: false, ocr: '' });
    expect(execute).toHaveBeenCalledTimes(1);
    expect(existsSync(join(dir, '0'))).toBe(false);
    await run(['three']);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('rechecks the deadline during a batch and withholds partial evidence', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(100);
    try {
      execute.mockReturnValueOnce('200').mockReturnValueOnce('외경 10x20x30cm').mockImplementationOnce(() => {
        now.mockReturnValue(200);
        return '200';
      });
      expect(await run(['one', 'two', 'three'], true, 200)).toMatchObject({ ocrStatus: 'partial', ocrDone: false, imagesRead: 1, ocr: '' });
      expect(execute).toHaveBeenCalledTimes(3);
    } finally { now.mockRestore(); }
  });

  it('skips proven completions, requeues failed and legacy entries behind unseen products, and obeys skips', async () => {
    const items = Object.fromEntries(['1', '2', '3', '4', '5', '6'].map((pd) => [pd, {
      item: { id: pd, name: '정리함', source: 'daiso', productUrl: `https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=${pd}` }, seenAt: '',
    }]));
    const save = (pd: string, data: unknown) => writeJsonAtomic(join(dir, 'detail', `${pd}.json`), data);
    save('1', await run(['one']));
    save('2', { at: '2026-02-02', ocrDone: true, imgCount: 2, ocr: '[img 1 failed]' });
    save('3', { at: '2026-02-01', ...await run([]) });
    save('4', { at: '2026-02-03', ...await run(['one'], false) });
    writeJsonAtomic(join(dir, 'imgocr', '2.json'), {});
    expect(pendingDetails(dir, items, [], ['6']).map((entry) => entry.pd)).toEqual(['5', '3', '2', '4']);
  });

  it('refreshes a published product after a source or rule change even with complete OCR and pack evidence', async () => {
    const item = { id: '1', source: 'daiso', name: '정리함', productUrl: 'https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=1' };
    const live = [{ ...item, dimensions: { width: '10' }, packQuantity: { basis: 'confirmed' } }];
    const pending = () => pendingDetails(dir, { '1': { item, seenAt: '' } }, live, []);
    const detail = { ...await run(['one']), sourceHash: pageHash(item.name, 'old'), extractionVersion };
    writeJsonAtomic(join(dir, 'raw/1.json'), { text: 'old' });
    writeJsonAtomic(join(dir, 'detail/1.json'), detail);
    expect(pending()).toEqual([]);
    writeJsonAtomic(join(dir, 'detail/1.json'), { ...detail, extractionVersion: 'old' });
    expect(pending()).toMatchObject([{ pd: '1', needOcr: true }]);
    writeJsonAtomic(join(dir, 'detail/1.json'), detail);
    writeJsonAtomic(join(dir, 'raw/1.json'), { text: 'new' });
    expect(pending()).toMatchObject([{ pd: '1', needOcr: true, sourceHash: pageHash(item.name, 'new') }]);
  });

  it('keeps genuine pack evidence but excludes the legacy purchase-unit inference', () => {
    const item = { id: '1', source: 'daiso', name: '정리함', productUrl: 'https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=1' };
    const live = [{ ...item, dimensions: { width: '20' }, packQuantity: { basis: 'confirmed', evidence: '페이지 "1개씩 구매" 기본가' } }];
    const pending = () => pendingDetails(dir, { '1': { item, seenAt: '' } }, live, []);
    expect(pending()).toMatchObject([{ pd: '1', needOcr: false }]);
    writeJsonAtomic(join(dir, 'packocr', '1.json'), { snips: ['상품구성 바구니 3개'] });
    expect(pending()).toHaveLength(0);
  });
});
