import React from 'react';
import { WATCH_ORDER_UNIVERSES } from '../data/movies';
import type { Movie } from '../types/movie';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import { CheckCircle2, Circle, Clock, ListOrdered } from 'lucide-react';

interface WatchOrdersViewProps {
  movies: Movie[];
  posterMap: Record<string, string>;
  watchedIds: string[];
  onToggleWatched: (movieId: string) => void;
  onSelectMovie: (movie: Movie) => void;
}

export const WatchOrdersView: React.FC<WatchOrdersViewProps> = ({
  movies,
  posterMap,
  watchedIds,
  onToggleWatched,
  onSelectMovie,
}) => {
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="editorial-panel rounded-2xl p-5 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
          <ListOrdered className="h-4 w-4" />
          Verified Chronological & Narrative Watch Orders
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
          Cinematic Universe Watch Orders
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Complete franchise timelines with checked progress and direct streaming links for every installment.
        </p>

        <div className="mt-7 space-y-6">
          {WATCH_ORDER_UNIVERSES.map((universe) => {
            const entries = universe.movieIds
              .map((id) => movies.find((m) => m.id === id))
              .filter((m): m is Movie => Boolean(m));
            const doneCount = entries.filter((m) => watchedIds.includes(m.id)).length;

            return (
              <div
                key={universe.id}
                className="rounded-2xl border border-white/10 bg-[#09090d] p-5"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                        style={{ backgroundColor: `${universe.accent}44` }}
                      >
                        {universe.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tech text-xs text-slate-400">
                        <Clock className="h-3.5 w-3.5" /> {universe.totalHours}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                      {universe.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-red-300/95">
                      {universe.subtitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{universe.description}</p>
                  </div>

                  <div className="shrink-0 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-right">
                    <p className="font-mono-tech text-xs font-bold text-emerald-300">
                      {doneCount} / {entries.length} Watched
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {entries.map((movie, idx) => {
                    const watched = watchedIds.includes(movie.id);
                    return (
                      <div
                        key={movie.id}
                        className={`flex gap-3.5 rounded-xl border p-3.5 transition ${
                          watched
                            ? 'border-emerald-400/40 bg-emerald-500/10'
                            : 'border-white/10 bg-white/[0.02]'
                        }`}
                      >
                        <div className="w-24 shrink-0">
                          <TheatricalPoster
                            movie={movie}
                            hydratedPosterUrl={posterMap[movie.id]}
                            size="sm"
                            showHoverActions={false}
                            onOpenDetail={() => onSelectMovie(movie)}
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between space-y-2">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono-tech text-[11px] font-bold text-amber-300">
                                PART {String(idx + 1).padStart(2, '0')}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleWatched(movie.id)}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                                  watched
                                    ? 'bg-emerald-500/30 text-emerald-200'
                                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                                }`}
                              >
                                {watched ? (
                                  <>
                                    <CheckCircle2 className="h-3 w-3" /> Watched
                                  </>
                                ) : (
                                  <>
                                    <Circle className="h-3 w-3" /> Mark Seen
                                  </>
                                )}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onSelectMovie(movie)}
                              className="mt-1 text-left font-display text-sm font-bold text-white transition-colors hover:text-orange-300"
                            >
                              {movie.title} ({movie.year})
                            </button>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                              {movie.quickVerdictLine}
                            </p>
                          </div>

                          <OTTJumpBar
                            movieTitle={movie.title}
                            movieYear={movie.year}
                            platforms={movie.ott.slice(0, 2)}
                            variant="compact"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
