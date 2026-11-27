import type { IndustryId, Movie, OTTPlatformId } from '../types/movie';
import type { UpcomingRelease } from '../data/movies';

export interface ApiMeta {
  requestId: string;
  latencyMs: number;
  cacheHit?: boolean;
  source?: string;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: { code: string; message: string };
  meta: ApiMeta;
}

export interface ServiceHealthPayload {
  service: string;
  status: string;
  runtime: string;
  uptimeSeconds: number;
  catalog: {
    total: number;
    salmanCount: number;
    byIndustry: Record<string, number>;
  };
  posterCache: {
    size: number;
    maxSize: number;
    hits: number;
    misses: number;
    hitRate: number;
    inFlight: number;
  };
  providers: {
    tmdbConfigured: boolean;
    wikipedia: boolean;
    cinemaIndex: boolean;
    itunesStore: boolean;
  };
}

export interface EnrichedUpcomingRelease extends UpcomingRelease {
  posterProvider?: string;
}

export interface CatalogQueryRequest {
  q?: string;
  industry?: 'all' | 'salman' | IndustryId;
  tier?: 'all' | 'perfection-goforit' | 'perfection';
  ott?: 'all' | OTTPlatformId;
  sort?: 'moctale' | 'imdb' | 'newest';
  page?: number;
  limit?: number;
}

export interface CatalogQueryPayload {
  items: Movie[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PosterResolveRequest {
  id?: string;
  title: string;
  year?: number;
  wikiTitle?: string;
  director?: string;
  cast?: string;
}

export interface PosterResolveItem {
  id?: string;
  title: string;
  url: string | null;
  provider: string;
  cached: boolean;
}

async function fetchApi<T>(input: string, init?: RequestInit, timeoutMs = 7500): Promise<T | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    return json.ok && json.data ? json.data : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchServiceHealth(): Promise<ServiceHealthPayload | null> {
  return fetchApi<ServiceHealthPayload>('/api/health', undefined, 5000);
}

export async function fetchUpcomingReleases(): Promise<EnrichedUpcomingRelease[] | null> {
  const data = await fetchApi<{ items: EnrichedUpcomingRelease[] }>('/api/upcoming', undefined, 10000);
  return data?.items ?? null;
}

export async function queryCatalogApi(
  params: CatalogQueryRequest
): Promise<CatalogQueryPayload | null> {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.industry) sp.set('industry', params.industry);
  if (params.tier) sp.set('tier', params.tier);
  if (params.ott) sp.set('ott', params.ott);
  if (params.sort) sp.set('sort', params.sort);
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  return fetchApi<CatalogQueryPayload>(`/api/movies?${sp.toString()}`, undefined, 6000);
}

export async function resolvePosterViaApi(
  query: PosterResolveRequest
): Promise<PosterResolveItem | null> {
  const sp = new URLSearchParams({ title: query.title });
  if (query.year) sp.set('year', String(query.year));
  if (query.wikiTitle) sp.set('wikiTitle', query.wikiTitle);
  if (query.director) sp.set('director', query.director);
  if (query.cast) sp.set('cast', query.cast);
  return fetchApi<PosterResolveItem>(`/api/poster?${sp.toString()}`, undefined, 8000);
}

export async function resolvePosterBatchViaApi(
  items: PosterResolveRequest[]
): Promise<PosterResolveItem[] | null> {
  if (items.length === 0) return [];
  const data = await fetchApi<{ results: PosterResolveItem[] }>(
    '/api/poster',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    },
    12000
  );
  return data?.results ?? null;
}
