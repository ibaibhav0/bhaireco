import { resolvePosterViaApi } from './apiClient';
import type { IndustryId, Movie } from '../types/movie';

const POSTER_CACHE_KEY = 'reelipse_free_poster_cache_v1';
const ACTOR_CACHE_KEY = 'reelipse_free_actor_cache_v1';
const TMDB_KEY_STORAGE = 'reelipse_free_tmdb_key';

type StringMap = Record<string, string>;

function readCache(key: string): StringMap {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as StringMap) : {};
  } catch {
    return {};
  }
}

function writeCache(key: string, data: StringMap): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedTmdbKey(): string {
  try {
    return localStorage.getItem(TMDB_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveTmdbKey(apiKey: string): void {
  try {
    if (apiKey.trim()) {
      localStorage.setItem(TMDB_KEY_STORAGE, apiKey.trim());
    } else {
      localStorage.removeItem(TMDB_KEY_STORAGE);
    }
  } catch {
    // Ignore
  }
}

const memoryPosterCache: StringMap = readCache(POSTER_CACHE_KEY);
const memoryActorCache: StringMap = readCache(ACTOR_CACHE_KEY);
const inFlightPosters = new Map<string, Promise<string | null>>();

function cleanWikiSrc(src?: string): string | null {
  if (!src) return null;
  return src.split('?')[0];
}

/**
 * Batch-fetches official poster thumbnails from Wikipedia PageImages (with pilicense=any)
 * for all movies that define a wikiTitle, caching hits in memory + localStorage.
 */
export async function hydrateMoviePosters(
  movies: Movie[],
  onUpdate: (posterMap: StringMap) => void
): Promise<void> {
  const missing = movies.filter((m) => !memoryPosterCache[m.id] && !m.livePosterUrl);
  if (missing.length === 0) {
    onUpdate({ ...memoryPosterCache });
    return;
  }

  onUpdate({ ...memoryPosterCache });

  const withWiki = missing.filter((m) => Boolean(m.wikiTitle));
  const chunkSize = 25;

  for (let i = 0; i < withWiki.length; i += chunkSize) {
    const chunk = withWiki.slice(i, i + chunkSize);
    const titlesParam = chunk.map((m) => m.wikiTitle!).join('|');
    const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&titles=${encodeURIComponent(
      titlesParam
    )}&prop=pageimages&pilicense=any&pithumbsize=500&format=json&origin=*`;

    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = (await res.json()) as {
        query?: {
          normalized?: Array<{ from: string; to: string }>;
          redirects?: Array<{ from: string; to: string }>;
          pages?: Record<string, { title?: string; thumbnail?: { source?: string } }>;
        };
      };

      const normalizedMap = new Map<string, string>();
      json.query?.normalized?.forEach((n) => normalizedMap.set(n.from, n.to));
      const redirectMap = new Map<string, string>();
      json.query?.redirects?.forEach((r) => redirectMap.set(r.from, r.to));

      const pageByTitle = new Map<string, string>();
      Object.values(json.query?.pages ?? {}).forEach((p) => {
        const src = cleanWikiSrc(p.thumbnail?.source);
        if (p.title && src) {
          pageByTitle.set(p.title.toLowerCase(), src);
        }
      });

      let updated = false;
      for (const m of chunk) {
        const raw = m.wikiTitle!;
        const step1 = normalizedMap.get(raw) ?? raw.replace(/_/g, ' ');
        const finalTitle = redirectMap.get(step1) ?? step1;
        const found =
          pageByTitle.get(finalTitle.toLowerCase()) ??
          pageByTitle.get(step1.toLowerCase());
        if (found) {
          memoryPosterCache[m.id] = found;
          updated = true;
        }
      }

      if (updated) {
        writeCache(POSTER_CACHE_KEY, memoryPosterCache);
        onUpdate({ ...memoryPosterCache });
      }
    } catch {
      // Network offline or blocked: bespoke theatrical posters remain intact
    }
  }
}

export async function fetchSinglePosterFallback(movie: Movie): Promise<string | null> {
  if (movie.livePosterUrl) return movie.livePosterUrl;
  if (memoryPosterCache[movie.id]) return memoryPosterCache[movie.id];
  if (inFlightPosters.has(movie.id)) {
    return inFlightPosters.get(movie.id)!;
  }

  const task = (async () => {
    const tmdbKey = getSavedTmdbKey();
    if (tmdbKey) {
      try {
        const tmdbRes = await fetch(
          `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(
            tmdbKey
          )}&query=${encodeURIComponent(movie.title)}&year=${movie.year}`
        );
        if (tmdbRes.ok) {
          const data = (await tmdbRes.json()) as {
            results?: Array<{ poster_path?: string }>;
          };
          const path = data.results?.[0]?.poster_path;
          if (path) {
            const full = `https://image.tmdb.org/t/p/w500${path}`;
            memoryPosterCache[movie.id] = full;
            writeCache(POSTER_CACHE_KEY, memoryPosterCache);
            return full;
          }
        }
      } catch {
        // Fallback to Wikipedia search
      }
    }

    const resolved = await resolvePosterViaApi({
      id: movie.id,
      title: movie.title,
      year: movie.year,
      wikiTitle: movie.wikiTitle,
      director: movie.director,
      cast: movie.cast.slice(0, 3).map((c) => c.name).join(', '),
    });
    if (resolved?.url) {
      memoryPosterCache[movie.id] = resolved.url;
      writeCache(POSTER_CACHE_KEY, memoryPosterCache);
      return resolved.url;
    }

    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        `${movie.title} ${movie.year} film`
      )}&gsrlimit=1&prop=pageimages&pilicense=any&pithumbsize=500&format=json&origin=*`;
      const res = await fetch(searchUrl);
      if (res.ok) {
        const json = (await res.json()) as {
          query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
        };
        const page = Object.values(json.query?.pages ?? {})[0];
        const src = cleanWikiSrc(page?.thumbnail?.source);
        if (src) {
          memoryPosterCache[movie.id] = src;
          writeCache(POSTER_CACHE_KEY, memoryPosterCache);
          return src;
        }
      }
    } catch {
      // Ignore
    }

    return null;
  })();

  inFlightPosters.set(movie.id, task);
  const result = await task;
  inFlightPosters.delete(movie.id);
  return result;
}

export async function fetchActorPortrait(actorName: string): Promise<string | null> {
  if (memoryActorCache[actorName]) return memoryActorCache[actorName];
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&titles=${encodeURIComponent(
      actorName
    )}&prop=pageimages&pilicense=any&pithumbsize=300&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
    };
    const page = Object.values(json.query?.pages ?? {})[0];
    const src = cleanWikiSrc(page?.thumbnail?.source);
    if (src) {
      memoryActorCache[actorName] = src;
      writeCache(ACTOR_CACHE_KEY, memoryActorCache);
      return src;
    }
  } catch {
    // Ignore
  }
  return null;
}

function guessIndustryFromLanguage(text: string): IndustryId {
  const lower = text.toLowerCase();
  if (lower.includes('telugu')) return 'telugu';
  if (lower.includes('tamil')) return 'tamil';
  if (lower.includes('malayalam')) return 'malayalam';
  if (lower.includes('kannada')) return 'kannada';
  if (
    lower.includes('marathi') ||
    lower.includes('bengali') ||
    lower.includes('punjabi') ||
    lower.includes('gujarati') ||
    lower.includes('bhojpuri')
  ) {
    return 'regional';
  }
  if (lower.includes('hindi') || lower.includes('bollywood') || lower.includes('indian')) {
    return 'hindi';
  }
  return 'global';
}

function guessLanguageLabel(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('telugu')) return 'Telugu';
  if (lower.includes('tamil')) return 'Tamil';
  if (lower.includes('malayalam')) return 'Malayalam';
  if (lower.includes('kannada')) return 'Kannada';
  if (lower.includes('marathi')) return 'Marathi';
  if (lower.includes('bengali')) return 'Bengali';
  if (lower.includes('punjabi')) return 'Punjabi';
  if (lower.includes('hindi') || lower.includes('bollywood')) return 'Hindi';
  if (lower.includes('japanese')) return 'Japanese';
  if (lower.includes('korean')) return 'Korean';
  if (lower.includes('french')) return 'French';
  if (lower.includes('spanish')) return 'Spanish';
  if (lower.includes('italian')) return 'Italian';
  if (lower.includes('american') || lower.includes('british')) return 'English';
  return 'Cinema';
}

/**
 * Searches ALL Indian & global movies live online (via TMDB if key provided, or Wikipedia Open Cinema Index without any API key)
 * and maps results into full interactive Movie objects with direct OTT jump buttons & community card!
 */
export async function searchAllIndianMoviesLive(query: string): Promise<Movie[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const tmdbKey = getSavedTmdbKey();
  if (tmdbKey) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(
          tmdbKey
        )}&query=${encodeURIComponent(trimmed)}&include_adult=false`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          results?: Array<{
            id: number;
            title: string;
            original_title?: string;
            overview?: string;
            release_date?: string;
            vote_average?: number;
            original_language?: string;
            poster_path?: string;
            backdrop_path?: string;
          }>;
        };
        const langToIndustry: Record<string, IndustryId> = {
          hi: 'hindi',
          te: 'telugu',
          ta: 'tamil',
          ml: 'malayalam',
          kn: 'kannada',
          mr: 'regional',
          bn: 'regional',
          pa: 'regional',
        };
        const langNames: Record<string, string> = {
          hi: 'Hindi',
          te: 'Telugu',
          ta: 'Tamil',
          ml: 'Malayalam',
          kn: 'Kannada',
          mr: 'Marathi',
          bn: 'Bengali',
          pa: 'Punjabi',
          en: 'English',
        };
        return (data.results ?? []).slice(0, 12).map((item) => {
          const year = item.release_date ? Number(item.release_date.slice(0, 4)) || 2024 : 2024;
          const langCode = item.original_language ?? 'hi';
          const score = Number((item.vote_average ?? 7.4).toFixed(1));
          return {
            id: `tmdb-${item.id}`,
            title: item.title,
            originalTitle: item.original_title,
            year,
            industry: langToIndustry[langCode] ?? 'global',
            language: langNames[langCode] ?? langCode.toUpperCase(),
            genres: ['Indian Cinema', 'Feature Film'],
            runtimeMinutes: 142,
            ageRating: 'UA 13+',
            imdbRating: score || 7.5,
            verdict: score >= 8 ? 'Absolute Cinema' : score >= 7 ? 'Go For It' : 'Worth the Hype',
            quickVerdictLine: 'Live TMDB index match — jump directly to stream or explore details.',
            tagline: 'Live Universal Cinema Catalog',
            synopsis: item.overview || 'Live indexed film from TMDB database.',
            director: 'Indexed via TMDB',
            musicDirector: 'Original Soundtrack',
            cast: [],
            castVoices: [
              {
                speaker: 'Live Index Note',
                role: 'Universal Catalog',
                quote:
                  'Pulled live from TMDB Open Database — click any streaming badge below to jump directly to where it streams.',
                context: 'Live API Search',
              },
            ],
            trivia: [
              `Indexed live via TMDB (ID #${item.id}) with zero paywalls or passes.`,
              'Direct OTT platform links below search Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV & YouTube automatically.',
            ],
            iconicDialogue: item.title,
            moctaleMeter: {
              perfection: Math.min(75, Math.round((score || 7.4) * 8)),
              goForIt: 25,
              timepass: 12,
              skipIt: 5,
              totalVotes: 'Live Score',
            },
            moctaleComments: [
              {
                id: `live-c-${item.id}`,
                author: 'CineRadar',
                handle: '@moctale_community',
                verdict: 'Go For It',
                comment: `Found via Live Indian Cinema Index! Add your own Moctale verdict and review below.`,
                upvotes: 42,
                tag: 'Live Indexed',
                createdAt: 'Just now',
              },
            ],
            ott: [
              { platform: 'netflix', accessType: 'Included', audioLanguages: ['Multi-Audio'] },
              { platform: 'prime', accessType: 'Included', audioLanguages: ['Multi-Audio'] },
              { platform: 'jiohotstar', accessType: 'Included', audioLanguages: ['Hindi / Regional'] },
              { platform: 'zee5', accessType: 'Included', audioLanguages: ['Regional'] },
              { platform: 'youtube', accessType: 'Free with Ads', audioLanguages: ['Original'] },
            ],
            postCredits: {
              hasMidCredits: false,
              hasPostCredits: false,
              summary: 'Check full credits or live theatrical notes.',
            },
            moods: ['live-search'],
            palette: ['#f97316', '#10b981', '#fbbf24'],
            livePosterUrl: item.poster_path
              ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
              : undefined,
            liveBackdropUrl: item.backdrop_path
              ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
              : undefined,
            isLiveFetched: true,
          };
        });
      }
    } catch {
      // Fallback to Wikipedia live index
    }
  }

  try {
    const wikiSearch = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `${trimmed} film`
    )}&gsrlimit=10&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=3&pilicense=any&pithumbsize=500&format=json&origin=*`;
    const res = await fetch(wikiSearch);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid: number;
            title: string;
            extract?: string;
            thumbnail?: { source?: string };
          }
        >;
      };
    };

    const pages = Object.values(json.query?.pages ?? {}).filter(
      (p) => p.extract && /film|movie|cinema|directed by/i.test(p.extract)
    );

    return pages.slice(0, 8).map((p) => {
      const yearMatch = p.extract?.match(/\b(19[5-9]\d|20[0-2]\d)\b/);
      const year = yearMatch ? Number(yearMatch[1]) : 2024;
      const cleanTitle = p.title.replace(/\s*\([^)]*film[^)]*\)/i, '').trim();
      const dirMatch = p.extract?.match(/directed by ([^.,;]+)/i);
      const director = dirMatch ? dirMatch[1].trim() : 'Feature Director';
      const extract = p.extract || '';
      const industry = guessIndustryFromLanguage(extract);
      const language = guessLanguageLabel(extract);

      return {
        id: `wiki-${p.pageid}`,
        title: cleanTitle,
        year,
        industry,
        language,
        genres: ['Indian Cinema', language],
        runtimeMinutes: 145,
        ageRating: 'UA',
        imdbRating: 7.8,
        verdict: 'Worth the Hype',
        quickVerdictLine: `${language} cinema feature (${year}) — indexed live with instant OTT jump links.`,
        tagline: `${language} Film Archive`,
        synopsis: extract,
        director,
        musicDirector: 'Original Film Score',
        cast: [],
        castVoices: [
          {
            speaker: director,
            role: 'Director Credit',
            quote: `Discovered via Open Indian Cinema Archive (${p.title}).`,
            context: 'Live Filmography Index',
          },
        ],
        trivia: [
          extract,
          'Live-fetched from Wikipedia Open Cinema Index — no paywall, no subscription gate.',
        ],
        iconicDialogue: cleanTitle,
        moctaleMeter: {
          perfection: 44,
          goForIt: 38,
          timepass: 13,
          skipIt: 5,
          totalVotes: 'Community Index',
        },
        moctaleComments: [
          {
            id: `wiki-c-${p.pageid}`,
            author: 'DesiCinephile',
            handle: '@moc_archive',
            verdict: 'Go For It',
            comment: `Pulled straight from the All-Indian Cinema live index. Tap any OTT button above to jump directly to streaming!`,
            upvotes: 19,
            tag: language,
            createdAt: 'Live Index',
          },
        ],
        ott: [
          { platform: 'prime', accessType: 'Included', audioLanguages: [language, 'Hindi'] },
          { platform: 'netflix', accessType: 'Included', audioLanguages: [language, 'English Sub'] },
          { platform: 'jiohotstar', accessType: 'Included', audioLanguages: [language] },
          { platform: 'zee5', accessType: 'Included', audioLanguages: [language] },
          { platform: 'youtube', accessType: 'Free with Ads', audioLanguages: [language] },
        ],
        postCredits: {
          hasMidCredits: false,
          hasPostCredits: false,
          summary: 'Standard end credits.',
        },
        moods: ['live-search'],
        palette: ['#fb923c', '#10b981', '#f59e0b'],
        wikiTitle: p.title,
        livePosterUrl: cleanWikiSrc(p.thumbnail?.source) ?? undefined,
        isLiveFetched: true,
      };
    });
  } catch {
    return [];
  }
}
