import { InFlightCoalescer, TTLLRUCache, type CacheStats } from './lruCache.js';

export interface PosterQuery {
  id?: string;
  title: string;
  year?: number;
  wikiTitle?: string;
  director?: string;
  cast?: string;
}

export interface PosterResult {
  id?: string;
  title: string;
  url: string | null;
  provider: 'tmdb' | 'wikipedia' | 'cinema-index' | 'itunes' | 'none';
  cached: boolean;
}

const UA = 'BhaiRecoApp/1.0 (https://bhaireco.vercel.app; contact@bhaireco.org)';
const posterCache = new TTLLRUCache<string, Omit<PosterResult, 'cached' | 'id'>>(
  1200,
  24 * 60 * 60 * 1000
);
const coalescer = new InFlightCoalescer<Omit<PosterResult, 'cached' | 'id'>>();

function cleanUrl(src?: string | null): string | null {
  if (!src) return null;
  const clean = src.split('?')[0];
  return clean.startsWith('http://') ? clean.replace('http://', 'https://') : clean;
}

function resizeAmazonArtwork(url: string, width = 380): string {
  if (!url.includes('media-amazon.com')) return url;
  return url.replace(/\._V1_[^.]*\.jpg$/i, `._V1_SX${width}_.jpg`);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6000): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (text.startsWith('You are ma')) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function tryTmdbPoster(title: string, year?: number): Promise<string | null> {
  const apiKey = process.env.TMDB_API_KEY || process.env.VITE_TMDB_KEY;
  if (!apiKey) return null;
  const params = new URLSearchParams({
    api_key: apiKey,
    query: title,
    include_adult: 'false',
  });
  if (year) params.set('year', String(year));
  const data = await fetchJsonWithTimeout<{
    results?: Array<{ poster_path?: string | null }>;
  }>(`https://api.themoviedb.org/3/search/movie?${params.toString()}`);
  const path = data?.results?.find((r) => r.poster_path)?.poster_path;
  return path ? `https://image.tmdb.org/t/p/w500${path}` : null;
}

async function tryWikipediaExact(wikiTitle?: string): Promise<string | null> {
  if (!wikiTitle) return null;
  const decoded = decodeURIComponent(wikiTitle);
  const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&titles=${encodeURIComponent(
    decoded
  )}&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=1&pilicense=any&pithumbsize=420&format=json`;
  const data = await fetchJsonWithTimeout<{
    query?: {
      pages?: Record<
        string,
        { title?: string; extract?: string; thumbnail?: { source?: string } }
      >;
    };
  }>(url);
  const page = Object.values(data?.query?.pages ?? {})[0];
  if (!page?.thumbnail?.source) return null;
  // Guard against redirects pointing purely to a filmmaker's bio instead of the movie
  if (
    page.extract &&
    /\b(?:is an Indian|is an American|film director|screenwriter)\b/i.test(page.extract) &&
    !/\b(?:is an? (?:\d{4}|upcoming)[\s\S]{0,40}film)\b/i.test(page.extract)
  ) {
    return null;
  }
  return cleanUrl(page.thumbnail.source);
}

interface ImdbSuggestItem {
  l?: string;
  y?: number;
  qid?: string;
  q?: string;
  s?: string;
  i?: { imageUrl?: string };
}

async function tryCinemaSuggestionIndex(query: PosterQuery): Promise<string | null> {
  const cleanTitle = query.title.replace(/\s*\([^)]*\)/g, '').trim();
  const candidates = [cleanTitle];
  if (query.year && query.year >= 2026) {
    candidates.push(`${cleanTitle} ${query.year}`);
  }

  const targetNorm = normalizeText(cleanTitle);
  const castTokens = normalizeText(query.cast ?? '')
    .split(' ')
    .filter((w) => w.length > 3);

  for (const term of candidates) {
    const ch = normalizeText(term)[0];
    if (!ch || !/[a-z0-9]/.test(ch)) continue;
    const url = `https://v3.sg.media-imdb.com/suggestion/${ch}/${encodeURIComponent(
      term.toLowerCase()
    )}.json`;
    const data = await fetchJsonWithTimeout<{ d?: ImdbSuggestItem[] }>(url);
    const items = (data?.d ?? []).filter(
      (x) => (x.qid === 'movie' || x.q === 'feature') && x.i?.imageUrl
    );
    if (!items.length) continue;

    let best: { score: number; url: string } | null = null;
    for (const item of items) {
      const labelNorm = normalizeText(item.l ?? '');
      let score = 0;
      if (labelNorm === targetNorm) score += 60;
      else if (labelNorm.includes(targetNorm) || targetNorm.includes(labelNorm)) score += 30;
      else continue;

      if (query.year && item.y) {
        const diff = Math.abs(item.y - query.year);
        if (diff === 0) score += 30;
        else if (diff === 1) score += 18;
        else if (diff <= 3) score += 6;
        else score -= 25;
      }

      const starsNorm = normalizeText(item.s ?? '');
      if (castTokens.length > 0 && castTokens.some((t) => starsNorm.includes(t))) {
        score += 25;
      }

      if (score >= 45 && (!best || score > best.score)) {
        best = {
          score,
          url: resizeAmazonArtwork(item.i!.imageUrl!, 380),
        };
      }
    }

    if (best) return best.url;
  }

  return null;
}

async function tryWikipediaSearch(query: PosterQuery): Promise<string | null> {
  const cleanTitle = query.title.replace(/\s*\([^)]*\)/g, '').trim();
  const q = query.year ? `${cleanTitle} ${query.year} film` : `${cleanTitle} film`;
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    q
  )}&gsrlimit=4&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=1&pilicense=any&pithumbsize=420&format=json`;
  const data = await fetchJsonWithTimeout<{
    query?: {
      pages?: Record<
        string,
        { title?: string; extract?: string; thumbnail?: { source?: string } }
      >;
    };
  }>(url);
  const pages = Object.values(data?.query?.pages ?? {});
  const targetNorm = normalizeText(cleanTitle);

  for (const p of pages) {
    if (!p.thumbnail?.source || !p.title) continue;
    const pNorm = normalizeText(p.title.replace(/\([^)]*\)/g, ''));
    if (!pNorm.includes(targetNorm) && !targetNorm.includes(pNorm)) continue;
    if (p.extract && !/\b(?:film|movie)\b/i.test(p.extract)) continue;
    return cleanUrl(p.thumbnail.source);
  }
  return null;
}

async function tryItunesMovie(query: PosterQuery): Promise<string | null> {
  const cleanTitle = query.title.replace(/\s*\([^)]*\)/g, '').trim();
  const data = await fetchJsonWithTimeout<{
    results?: Array<{
      trackName?: string;
      releaseDate?: string;
      artworkUrl100?: string;
    }>;
  }>(
    `https://itunes.apple.com/search?term=${encodeURIComponent(cleanTitle)}&entity=movie&limit=5`
  );
  const targetNorm = normalizeText(cleanTitle);
  for (const item of data?.results ?? []) {
    if (!item.artworkUrl100 || !item.trackName) continue;
    if (!normalizeText(item.trackName).includes(targetNorm)) continue;
    if (query.year && item.releaseDate) {
      const y = Number(item.releaseDate.slice(0, 4));
      if (Math.abs(y - query.year) > 2) continue;
    }
    return item.artworkUrl100.replace(/100x100bb/i, '600x600bb');
  }
  return null;
}

export async function resolvePoster(query: PosterQuery): Promise<PosterResult> {
  const cacheKey = `${normalizeText(query.title)}::${query.year ?? ''}::${query.wikiTitle ?? ''}`;
  const hit = posterCache.get(cacheKey);
  if (hit) {
    return { ...hit, id: query.id, cached: true };
  }

  const computed = await coalescer.run(cacheKey, async () => {
    const tmdb = await tryTmdbPoster(query.title, query.year);
    if (tmdb) {
      const val = { title: query.title, url: tmdb, provider: 'tmdb' as const };
      posterCache.set(cacheKey, val);
      return val;
    }

    const wikiExact = await tryWikipediaExact(query.wikiTitle);
    if (wikiExact) {
      const val = { title: query.title, url: wikiExact, provider: 'wikipedia' as const };
      posterCache.set(cacheKey, val);
      return val;
    }

    // For upcoming / unreleased or un-thumbnailed films, consult cinema index before broad search
    const suggest = await tryCinemaSuggestionIndex(query);
    if (suggest) {
      const val = { title: query.title, url: suggest, provider: 'cinema-index' as const };
      posterCache.set(cacheKey, val);
      return val;
    }

    const wikiSearch = await tryWikipediaSearch(query);
    if (wikiSearch) {
      const val = { title: query.title, url: wikiSearch, provider: 'wikipedia' as const };
      posterCache.set(cacheKey, val);
      return val;
    }

    const itunes = await tryItunesMovie(query);
    if (itunes) {
      const val = { title: query.title, url: itunes, provider: 'itunes' as const };
      posterCache.set(cacheKey, val);
      return val;
    }

    const miss = { title: query.title, url: null, provider: 'none' as const };
    // Short negative cache (5m) prevents tight retry loops on unavailable entries
    posterCache.set(cacheKey, miss, 5 * 60 * 1000);
    return miss;
  });

  return { ...computed, id: query.id, cached: false };
}

export async function resolvePosterBatch(
  items: PosterQuery[],
  concurrency = 4
): Promise<PosterResult[]> {
  const results: PosterResult[] = new Array(items.length);
  let cursor = 0;

  const workers = Array.from(
    { length: Math.min(concurrency, Math.max(1, items.length)) },
    async () => {
      while (cursor < items.length) {
        const idx = cursor++;
        results[idx] = await resolvePoster(items[idx]);
      }
    }
  );

  await Promise.all(workers);
  return results;
}

export function getPosterCacheStats(): CacheStats & { inFlight: number } {
  return {
    ...posterCache.stats(),
    inFlight: coalescer.activeCount(),
  };
}
