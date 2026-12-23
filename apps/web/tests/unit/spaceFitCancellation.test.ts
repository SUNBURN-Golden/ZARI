import { afterEach, expect, it, vi } from 'vitest';
import { workerReviewer } from '../../src/features/catalog/bundle';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('aborts a pending catalog fetch without falling back to cache or starting review', async () => {
  vi.stubEnv('VITE_ZARI_CATALOG_R2_BASE', 'https://test-bucket.r2.dev/zari/');
  const open = vi.fn();
  vi.stubGlobal('indexedDB', { open });
  const http = vi.fn<typeof fetch>((_, options) => new Promise((_, reject) => {
    options?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
  }));
  vi.stubGlobal('fetch', http);
  const { loadCatalog } = await import('../../src/features/space-fit/catalog');
  const controller = new AbortController();
  const review = vi.fn();
  const pending = loadCatalog({ review }, controller.signal);
  expect(http.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);
  controller.abort();
  expect(http.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  await expect(loadCatalog({ review }, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(http).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();
  expect(review).not.toHaveBeenCalled();
});

it('releases a cancelled review worker and allows an immediate fresh review', async () => {
  const terminate = vi.fn();
  vi.stubGlobal('Worker', class {
    terminate = terminate;
    onmessage?: (message: { data: { ok: boolean; json: string } }) => void;
    postMessage(text: string) {
      if (text === 'fresh') this.onmessage?.({ data: { ok: true, json: '{"quarantined":false}' } });
    }
  });
  const controller = new AbortController();
  const pending = workerReviewer(controller.signal).review('old');
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  expect(terminate).toHaveBeenCalledTimes(1);
  await expect(workerReviewer().review('fresh')).resolves.toEqual({ quarantined: false });
  expect(terminate).toHaveBeenCalledTimes(2);
});
