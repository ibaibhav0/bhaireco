import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const { createServer } = req('vite');

let vite;
let lruMod;
let catalogMod;
let moviesApiMod;
let healthApiMod;
let httpMod;

test.before(async () => {
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  lruMod = await vite.ssrLoadModule('/api/_lib/lruCache.ts');
  catalogMod = await vite.ssrLoadModule('/api/_lib/catalogIndex.ts');
  moviesApiMod = await vite.ssrLoadModule('/api/movies.ts');
  healthApiMod = await vite.ssrLoadModule('/api/health.ts');
  httpMod = await vite.ssrLoadModule('/api/_lib/http.ts');
});

test.after(async () => {
  if (vite) await vite.close();
});

test('TTLLRUCache enforces maxSize eviction, TTL expiration, and telemetry', async () => {
  const { TTLLRUCache } = lruMod;
  const cache = new TTLLRUCache(2, 150);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1); // promotes 'a' to MRU; 'b' becomes LRU
  cache.set('c', 3); // evicts 'b'
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('c'), 3);

  const stats = cache.stats();
  assert.equal(stats.evictions, 1);
  assert.equal(stats.hits, 3);

  await new Promise((r) => setTimeout(r, 180));
  assert.equal(cache.get('a'), undefined);
});

test('InFlightCoalescer deduplicates concurrent calls for identical keys', async () => {
  const { InFlightCoalescer } = lruMod;
  const coalescer = new InFlightCoalescer();
  let executions = 0;

  const work = async () => {
    executions += 1;
    await new Promise((r) => setTimeout(r, 25));
    return 'resolved-url';
  };

  const results = await Promise.all([
    coalescer.run('same-key', work),
    coalescer.run('same-key', work),
    coalescer.run('same-key', work),
  ]);

  assert.equal(executions, 1);
  assert.deepEqual(results, ['resolved-url', 'resolved-url', 'resolved-url']);
});

test('CatalogSearchEngine indexes 1000+ movies with deterministic filtering and pagination', () => {
  const engine = catalogMod.getCatalogEngine();
  const facets = engine.getFacets();
  assert.ok(facets.total >= 1400, `Expected 1400+ movies, got ${facets.total}`);
  assert.ok(facets.salmanCount >= 80, `Expected 80+ Salman titles, got ${facets.salmanCount}`);

  const page1 = engine.query({ industry: 'salman', page: 1, limit: 15, sort: 'moctale' });
  assert.equal(page1.items.length, 15);
  assert.equal(page1.page, 1);
  assert.ok(page1.hasMore);

  const specific = engine.getById('bajrangi-bhaijaan');
  assert.equal(specific?.title, 'Bajrangi Bhaijaan');
});

test('GET /api/movies returns paginated envelope, supports ETag 304, and 404 for missing IDs', async () => {
  const res = await moviesApiMod.GET(
    new Request('https://bhaireco.vercel.app/api/movies?industry=hindi&limit=5')
  );
  assert.equal(res.status, 200);
  const etag = res.headers.get('etag');
  assert.ok(etag);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.data.items.length, 5);

  const notModified = await moviesApiMod.GET(
    new Request('https://bhaireco.vercel.app/api/movies?industry=hindi&limit=5', {
      headers: { 'if-none-match': etag },
    })
  );
  assert.equal(notModified.status, 304);

  const missing = await moviesApiMod.GET(
    new Request('https://bhaireco.vercel.app/api/movies?id=does-not-exist-xyz')
  );
  assert.equal(missing.status, 404);
  const errBody = await missing.json();
  assert.equal(errBody.ok, false);
  assert.equal(errBody.error.code, 'MOVIE_NOT_FOUND');
});

test('GET /api/health reports healthy catalog and provider status', async () => {
  const res = await healthApiMod.GET(new Request('https://bhaireco.vercel.app/api/health'));
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.ok, true);
  assert.equal(json.data.status, 'healthy');
  assert.ok(json.data.catalog.total >= 1400);
  assert.equal(httpMod.parseBoundedInt('999', 10, 1, 60), 60);
  assert.equal(httpMod.parseBoundedInt('abc', 10, 1, 60), 10);
});
