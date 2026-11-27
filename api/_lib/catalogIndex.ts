import { ALL_CURATED_MOVIES } from '../../src/data/movies.js';
import type { IndustryId, Movie, OTTPlatformId } from '../../src/types/movie.js';

export interface CatalogQueryParams {
  id?: string;
  q?: string;
  industry?: 'all' | 'salman' | IndustryId;
  tier?: 'all' | 'perfection-goforit' | 'perfection';
  ott?: 'all' | OTTPlatformId;
  sort?: 'moctale' | 'imdb' | 'newest';
  page?: number;
  limit?: number;
}

export interface CatalogFacets {
  total: number;
  salmanCount: number;
  byIndustry: Record<string, number>;
}

export interface CatalogQueryResult {
  items: Movie[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  facets: CatalogFacets;
}

interface IndexedEntry {
  movie: Movie;
  searchText: string;
  isSalman: boolean;
  ottSet: Set<OTTPlatformId>;
  moctaleCombined: number;
}

class CatalogSearchEngine {
  private readonly entries: IndexedEntry[];
  private readonly byId = new Map<string, Movie>();
  private readonly facets: CatalogFacets;

  constructor(movies: Movie[]) {
    const byIndustry: Record<string, number> = {};
    let salmanCount = 0;

    this.entries = movies.map((movie) => {
      this.byId.set(movie.id, movie);
      byIndustry[movie.industry] = (byIndustry[movie.industry] ?? 0) + 1;

      const isSalman = movie.cast.some((c) =>
        c.name.toLowerCase().includes('salman khan')
      );
      if (isSalman) salmanCount += 1;

      const searchText = [
        movie.title,
        movie.language,
        movie.director,
        movie.tagline,
        ...movie.genres,
        ...movie.cast.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();

      return {
        movie,
        searchText,
        isSalman,
        ottSet: new Set(movie.ott.map((o) => o.platform)),
        moctaleCombined:
          movie.moctaleMeter.perfection + movie.moctaleMeter.goForIt,
      };
    });

    this.facets = {
      total: movies.length,
      salmanCount,
      byIndustry,
    };
  }

  getById(id: string): Movie | undefined {
    return this.byId.get(id);
  }

  getFacets(): CatalogFacets {
    return this.facets;
  }

  query(params: CatalogQueryParams): CatalogQueryResult {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(60, Math.max(1, params.limit ?? 30));
    const sort = params.sort ?? 'moctale';
    const tier = params.tier ?? 'all';
    const industry = params.industry ?? 'all';
    const ott = params.ott ?? 'all';
    const tokens = (params.q ?? '')
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const matched: Movie[] = [];

    for (const entry of this.entries) {
      const m = entry.movie;

      if (industry === 'salman') {
        if (!entry.isSalman) continue;
      } else if (industry !== 'all' && m.industry !== industry) {
        continue;
      }

      if (tier === 'perfection' && m.moctaleMeter.perfection < 70) {
        continue;
      }
      if (tier === 'perfection-goforit' && entry.moctaleCombined < 80) {
        continue;
      }

      if (ott !== 'all' && !entry.ottSet.has(ott)) {
        continue;
      }

      if (tokens.length > 0 && !tokens.every((t) => entry.searchText.includes(t))) {
        continue;
      }

      matched.push(m);
    }

    matched.sort((a, b) => {
      if (sort === 'moctale') {
        return b.moctaleMeter.perfection - a.moctaleMeter.perfection;
      }
      if (sort === 'imdb') {
        return b.imdbRating - a.imdbRating;
      }
      return b.year - a.year;
    });

    const total = matched.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const items = matched.slice(offset, offset + limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasMore: offset + items.length < total,
      facets: this.facets,
    };
  }
}

let singleton: CatalogSearchEngine | null = null;

export function getCatalogEngine(): CatalogSearchEngine {
  if (!singleton) {
    singleton = new CatalogSearchEngine(ALL_CURATED_MOVIES);
  }
  return singleton;
}
