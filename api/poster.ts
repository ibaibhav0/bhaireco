import { errorResponse, jsonResponse } from './_lib/http.js';
import {
  getPosterCacheStats,
  resolvePoster,
  resolvePosterBatch,
  type PosterQuery,
} from './_lib/posterResolver.js';

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const url = new URL(request.url, 'https://bhaireco.vercel.app');
    const title = url.searchParams.get('title')?.trim();
    if (!title) {
      return errorResponse('INVALID_QUERY', 'Missing required "title" query parameter', 400, startedAt);
    }

    const yearRaw = url.searchParams.get('year');
    const year = yearRaw ? Number.parseInt(yearRaw, 10) : undefined;
    const wikiTitle = url.searchParams.get('wikiTitle')?.trim() || undefined;
    const director = url.searchParams.get('director')?.trim() || undefined;
    const cast = url.searchParams.get('cast')?.trim() || undefined;

    const result = await resolvePoster({
      title,
      year: Number.isFinite(year) ? year : undefined,
      wikiTitle,
      director,
      cast,
    });

    return jsonResponse(request, result, {
      startedAt,
      cacheHit: result.cached,
      source: result.provider,
      cacheControl: result.url
        ? 'public, s-maxage=86400, stale-while-revalidate=604800'
        : 'public, s-maxage=300, stale-while-revalidate=1800',
    });
  } catch (err) {
    console.error('[api/poster] GET failure:', err);
    return errorResponse('POSTER_RESOLVE_FAILED', 'Unable to resolve poster right now', 500, startedAt);
  }
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const body = (await request.json().catch(() => null)) as { items?: PosterQuery[] } | null;
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
      return errorResponse(
        'INVALID_PAYLOAD',
        'Expected JSON body with non-empty "items" array',
        400,
        startedAt
      );
    }

    const items = body.items
      .filter((x) => x && typeof x.title === 'string' && x.title.trim().length > 0)
      .slice(0, 24);

    const results = await resolvePosterBatch(items, 4);
    const resolvedCount = results.filter((r) => Boolean(r.url)).length;

    return jsonResponse(
      request,
      { results, resolvedCount, requestedCount: items.length },
      {
        startedAt,
        source: 'multi-provider-batch',
        cacheControl: 'public, s-maxage=43200, stale-while-revalidate=604800',
        extraMeta: { cache: getPosterCacheStats() },
      }
    );
  } catch (err) {
    console.error('[api/poster] POST batch failure:', err);
    return errorResponse('POSTER_BATCH_FAILED', 'Batch poster resolution failed', 500, startedAt);
  }
}
