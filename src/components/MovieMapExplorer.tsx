import React, { useMemo, useState } from 'react';
import { MOVIE_MAP_CONNECTIONS } from '../data/movies';
import type { Movie } from '../types/movie';
import { MovieAutocomplete } from './MovieAutocomplete';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import { ArrowRight, Compass, Network, Sparkles } from 'lucide-react';

interface MovieMapExplorerProps {
  movies: Movie[];
  posterMap: Record<string, string>;
  onSelectMovie: (movie: Movie) => void;
  onAddLiveMovies?: (fetched: Movie[]) => void;
}

export const MovieMapExplorer: React.FC<MovieMapExplorerProps> = ({
  movies,
  posterMap,
  onSelectMovie,
  onAddLiveMovies,
}) => {
  const [centerId, setCenterId] = useState<string>('vikram');
  const [trail, setTrail] = useState<string[]>(['vikram']);

  const centerMovie = movies.find((m) => m.id === centerId) ?? movies[0];

  const connectedNodes = useMemo(() => {
    const links = MOVIE_MAP_CONNECTIONS.filter(
      (c) => c.sourceId === centerId || c.targetId === centerId
    );
    const items: Array<{ movie: Movie; reason: string }> = [];

    links.forEach((link) => {
      const otherId = link.sourceId === centerId ? link.targetId : link.sourceId;
      const found = movies.find((m) => m.id === otherId);
      if (found && !items.some((i) => i.movie.id === found.id)) {
        items.push({ movie: found, reason: link.reason });
      }
    });

    if (items.length < 4) {
      movies
        .filter(
          (m) =>
            m.id !== centerId &&
            !items.some((i) => i.movie.id === m.id) &&
            m.genres.some((g) => centerMovie?.genres.includes(g))
        )
        .slice(0, 6 - items.length)
        .forEach((m) => items.push({ movie: m, reason: `Shared ${m.genres[0]} DNA` }));
    }
    return items.slice(0, 6);
  }, [centerId, movies, centerMovie]);

  const hopTo = (id: string) => {
    setCenterId(id);
    setTrail((prev) => (prev[prev.length - 1] === id ? prev : [...prev.slice(-6), id]));
  };

  if (!centerMovie) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="editorial-panel relative overflow-hidden rounded-2xl p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-400">
              <Network className="h-3.5 w-3.5 text-orange-400" />
              Interactive Cinema Map
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Hop Through Indian & World Cinema Connections
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Type any movie to center the map or click connected films to pivot across stars, universes, and directors.
            </p>
          </div>

          <div className="w-full md:w-80">
            <MovieAutocomplete
              movies={movies}
              selectedId={centerId}
              posterMap={posterMap}
              onSelect={(chosen) => hopTo(chosen.id)}
              onAddLiveMovies={onAddLiveMovies}
              prefixLabel="Center:"
              placeholder="Type any movie to center..."
            />
          </div>
        </div>

        {/* Exploration Breadcrumb Trail */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400">Hop Trail:</span>
          {trail.map((tid, idx) => {
            const m = movies.find((x) => x.id === tid);
            if (!m) return null;
            return (
              <React.Fragment key={`${tid}-${idx}`}>
                {idx > 0 && <ArrowRight className="h-3 w-3 text-slate-500" />}
                <button
                  type="button"
                  onClick={() => hopTo(tid)}
                  className={`fluid-pill rounded-lg px-2.5 py-1 font-semibold ${
                    tid === centerId
                      ? 'bg-red-600/25 text-red-200'
                      : 'bg-white/5 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {m.title}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Constellation Canvas Grid */}
        <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Center Focal Node */}
          <div className="rounded-3xl border border-red-500/35 bg-gradient-to-br from-red-600/10 via-[#09090d] to-emerald-600/10 p-5 lg:col-span-5">
            <div className="flex flex-col gap-5 sm:flex-row lg:flex-col">
              <div className="mx-auto w-44 shrink-0 sm:w-48">
                <TheatricalPoster
                  movie={centerMovie}
                  hydratedPosterUrl={posterMap[centerMovie.id]}
                  showHoverActions={false}
                  onOpenDetail={() => onSelectMovie(centerMovie)}
                />
              </div>
              <div className="space-y-2.5 text-center lg:text-left">
                <span className="inline-flex items-center gap-1 rounded-full bg-red-600/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-200">
                  <Compass className="h-3 w-3 text-red-400" /> Active Center Node
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {centerMovie.title}
                </h3>
                <p className="text-xs text-slate-300">
                  {centerMovie.language} • Dir. {centerMovie.director} • {centerMovie.moctaleMeter.perfection}% Perfection
                </p>
                <OTTJumpBar
                  movieTitle={centerMovie.title}
                  movieYear={centerMovie.year}
                  platforms={centerMovie.ott}
                  variant="compact"
                />
                <button
                  type="button"
                  onClick={() => onSelectMovie(centerMovie)}
                  className="fluid-btn mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-600/20 px-4 py-2 text-xs font-bold text-white hover:bg-red-600/30"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-300" />
                  Inspect Cast, Trivia & Moctale Comments
                </button>
              </div>
            </div>
          </div>

          {/* Orbiting Connected Nodes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {connectedNodes.map(({ movie, reason }) => (
              <div
                key={movie.id}
                className="fluid-card group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#09090d] p-3.5"
              >
                <div className="w-20 shrink-0">
                  <TheatricalPoster
                    movie={movie}
                    hydratedPosterUrl={posterMap[movie.id]}
                    size="sm"
                    showHoverActions={false}
                    onOpenDetail={() => onSelectMovie(movie)}
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <span className="inline-block rounded-md bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
                    {reason}
                  </span>
                  <h4 className="font-display text-sm font-bold text-white">
                    {movie.title} <span className="text-xs font-normal text-slate-400">({movie.year})</span>
                  </h4>
                  <p className="line-clamp-1 text-[11px] text-slate-300">
                    {movie.language} • {movie.genres.slice(0, 2).join(', ')}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => hopTo(movie.id)}
                      className="fluid-pill rounded-lg bg-red-600/20 px-2.5 py-1 text-[11px] font-bold text-red-200 hover:bg-red-600/35"
                    >
                      Pivot Node →
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMovie(movie)}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/20"
                    >
                      Intel
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
