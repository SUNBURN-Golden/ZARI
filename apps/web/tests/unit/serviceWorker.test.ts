import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

// Run the shipped worker with an in-memory origin. A deployment can change
// between the manifest read and addAll, including a wrong body with HTTP 200.
const scope = 'https://zari.example/';
const url = (path: string) => new URL(path, scope).href;
function release(id: string) {
  const files: Record<string, string> = { 'index.html': `<script src="${id}.js"></script>`, [`${id}.js`]: `code ${id}` };
  const integrity = Object.fromEntries(Object.entries(files).map(([path, text]) => [
    path, { size: Buffer.byteLength(text), sha256: createHash('sha256').update(text).digest('hex') },
  ]));
  return { files, manifest: { buildId: id, builtAt: `2026-01-0${id}T00:00:00Z`, assets: Object.keys(files), integrity } };
}

function shell() {
  const network = { release: release('1'), offline: false };
  const handlers = new Map<string, (event: object) => void>();
  const stores = new Map<string, Map<string, Response>>();
  async function open(name: string) {
    const store = stores.get(name) ?? new Map<string, Response>();
    stores.set(name, store);
    return {
      match: async (path: string) => store.get(url(path))?.clone(),
      put: async (path: string, value: Response) => store.set(url(path), value),
      delete: async (path: string) => store.delete(url(path)),
      addAll: async (requests: Request[]) => {
        for (const request of requests) {
          const text = network.release.files[request.url.slice(scope.length)];
          if (network.offline || text === undefined) throw Error('unavailable');
          store.set(request.url, new Response(text));
        }
      },
    };
  }
  runInNewContext(readFileSync('apps/web/public/sw.js', 'utf8'), {
    URL, Request, Response, crypto,
    self: {
      registration: { scope }, location: new URL(scope), clients: { matchAll: async () => [] },
      addEventListener: handlers.set.bind(handlers),
    },
    caches: { open, keys: async () => [...stores.keys()], delete: async (name: string) => stores.delete(name) },
    fetch: async (request: string | Request) => {
      if (network.offline) throw Error('offline');
      if (request === 'zari-build.json') return Response.json(network.release.manifest);
      return new Response(network.release.files['index.html']);
    },
  });
  async function visit(path = '') {
    let response!: Promise<Response>;
    let background: Promise<void> | undefined;
    handlers.get('fetch')!({
      request: { url: url(path), method: 'GET', mode: path ? 'cors' : 'navigate' },
      respondWith: (p: Promise<Response>) => { response = p; },
      waitUntil: (p: Promise<void>) => { background = p; },
    });
    const result = await response;
    await background;
    return result.text();
  }
  return { network, visit, open, stores };
}

it('serves active HTML with its assets while staging, then switches both at the next offline visit', async () => {
  const { network, visit } = shell();
  await visit();
  await visit();
  network.release = release('2');
  expect(await visit()).toContain('1.js');
  network.offline = true;
  expect(await visit('1.js')).toBe('code 1');
  expect(await visit()).toContain('2.js');
  expect(await visit('2.js')).toBe('code 2');
});

it.each(['code X', 'short', 'map'])('rejects corrupt or excluded staged assets (%s)', async (bad) => {
  const { network, visit, open, stores } = shell();
  await visit();
  await visit();
  const { manifest, files } = network.release = release('2');
  if (bad === 'map') {
    manifest.assets.push('2.js.map');
    manifest.integrity['2.js.map'] = manifest.integrity['2.js']!;
    files['2.js.map'] = files['2.js']!;
  } else files['2.js'] = bad;
  expect(await visit()).toContain('1.js');
  expect(await (await open('zari-shell-meta')).match('staged.json')).toBeUndefined();
  expect(stores.has('zari-build-2')).toBe(false);
  network.offline = true;
  expect(await visit()).toContain('1.js');
});

it('checks the cached bytes again before promoting an apparently complete update', async () => {
  const { network, visit, open } = shell();
  await visit();
  await visit();
  network.release = release('2');
  await visit();
  await (await open('zari-build-2')).put('2.js', new Response('code X'));
  network.offline = true;
  expect(await visit()).toContain('1.js');
  expect(await (await open('zari-shell-meta')).match('staged.json')).toBeUndefined();
});

it('never fills an evicted active document with the next deployment’s HTML', async () => {
  const { network, visit, open } = shell();
  await visit();
  await visit();
  await (await open('zari-build-1')).delete('index.html');
  expect(await visit()).toContain('1.js');
  network.release = release('2');
  expect(await visit()).toBe('offline');
  expect(await visit()).toContain('2.js');
});
