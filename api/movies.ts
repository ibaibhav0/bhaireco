import { getCatalogEngine } from './_lib/catalogIndex.js';
import { errorResponse, jsonResponse, parseBoundedInt } from './_lib/http.js';
import type { IndustryId, OTTPlatformId } from '../src/types/movie.js';

const VALID_INDUSTRIES = new Set([
  'all',
  'salman',
  'hindi',
  'telugu',
  'tamil',
  'malayalam',
  'kannada',
  'regional',
  'global',
]);

const VALID_TIERS = new Set(['all', 'perfection-goforit', 'perfection']);
const VALID_SORTS = new Set(['moctale', 'imdb', 'newest']);

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const url = new URL(request.url, 'https://bhaireco.vercel.app');
    const engine = getCatalogEngine();

    const id = url.searchParams.get('id')?.trim();
    if (id) {
      const found = engine.getById(id);
      if (!found) {
        return errorResponse('MOVIE_NOT_FOUND', `No movie found with id "${id}"`, 404, startedAt);
      }
      return jsonResponse(request, found, {
        startedAt,
        cacheControl: 'public, s-maxage=3600, stale-while-revalidate=86400',
        source: 'catalog-index',
      });
    }

    const rawInd = url.searchParams.get('industry') ?? 'all';
    const rawTier = url.searchParams.get('tier') ?? 'all';
    const rawOtt = url.searchParams.get('ott') ?? 'all';
    const rawSort = url.searchParams.get('sort') ?? 'moctale';
    const q = url.searchParams.get('q') ?? '';
    const page = parseBoundedInt(url.searchParams.get('page'), 1, 1, 200);
    const limit = parseBoundedInt(url.searchParams.get('limit'), 30, 1, 60);

    const industry = VALID_INDUSTRIES.has(rawInd)
      ? (rawInd as 'all' | 'salman' | IndustryId)
      : 'all';
    const tier = VALID_TIERS.has(rawTier)
      ? (rawTier as 'all' | 'perfection-goforit' | 'perfection')
      : 'all';
    const sort = VALID_SORTS.has(rawSort)
      ? (rawSort as 'moctale' | 'imdb' | 'newest')
      : 'moctale';

    const result = engine.query({
      q,
      industry,
      tier,
      ott: rawOtt as 'all' | OTTPlatformId,
      sort,
      page,
      limit,
    });

    return jsonResponse(request, result, {
      startedAt,
      cacheControl: 'public, s-maxage=1800, stale-while-revalidate=86400',
      source: 'catalog-index',
    });
  } catch (err) {
    console.error('[api/movies] query failure:', err);
    return errorResponse('CATALOG_QUERY_ERROR', 'Failed to query movie catalog', 500, startedAt);
  }
}
