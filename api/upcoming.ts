import { UPCOMING_RELEASES } from '../src/data/movies.js';
import { errorResponse, jsonResponse } from './_lib/http.js';
import { resolvePosterBatch } from './_lib/posterResolver.js';

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const resolved = await resolvePosterBatch(
      UPCOMING_RELEASES.map((u) => ({
        id: u.id,
        title: u.title,
        year: Number(u.releaseDate.slice(0, 4)),
        wikiTitle: u.wikiTitle,
        director: u.director,
        cast: u.cast,
      })),
      4
    );

    const posterMap = new Map(resolved.map((r) => [r.id, r]));

    const items = UPCOMING_RELEASES.map((item) => {
      const hit = posterMap.get(item.id);
      return {
        ...item,
        posterUrl: hit?.url ?? item.posterUrl ?? null,
        posterProvider: hit?.provider ?? (item.posterUrl ? 'curated' : 'none'),
      };
    });

    return jsonResponse(
      request,
      {
        items,
        serverTimeIso: new Date().toISOString(),
        resolvedPosters: items.filter((i) => Boolean(i.posterUrl)).length,
        total: items.length,
      },
      {
        startedAt,
        source: 'upcoming-pipeline',
        cacheControl: 'public, s-maxage=21600, stale-while-revalidate=86400',
      }
    );
  } catch (err) {
    console.error('[api/upcoming] error:', err);
    return errorResponse('UPCOMING_FETCH_FAILED', 'Failed to enrich upcoming schedule', 500, startedAt);
  }
}
