import { getCatalogEngine } from './_lib/catalogIndex.js';
import { errorResponse, jsonResponse } from './_lib/http.js';
import { getPosterCacheStats } from './_lib/posterResolver.js';

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const engine = getCatalogEngine();
    const facets = engine.getFacets();
    const posterStats = getPosterCacheStats();

    return jsonResponse(
      request,
      {
        service: 'bhaireco-api',
        status: 'healthy',
        runtime: `node ${process.version}`,
        uptimeSeconds: Math.round(process.uptime()),
        catalog: facets,
        posterCache: posterStats,
        providers: {
          tmdbConfigured: Boolean(process.env.TMDB_API_KEY || process.env.VITE_TMDB_KEY),
          wikipedia: true,
          cinemaIndex: true,
          itunesStore: true,
        },
      },
      {
        startedAt,
        cacheControl: 'no-store',
        source: 'memory-index',
      }
    );
  } catch (err) {
    console.error('[api/health] error:', err);
    return errorResponse('HEALTH_CHECK_FAILED', 'Unable to inspect service health', 500, startedAt);
  }
}
