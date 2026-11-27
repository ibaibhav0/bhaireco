import React, { useState } from 'react';
import type { Movie } from '../types/movie';
import { MovieAutocomplete } from './MovieAutocomplete';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import { GitCompare, Sparkles } from 'lucide-react';

interface CompareViewProps {
  movies: Movie[];
  posterMap: Record<string, string>;
  onSelectMovie: (movie: Movie) => void;
  onAddLiveMovies?: (fetched: Movie[]) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  movies,
  posterMap,
  onSelectMovie,
  onAddLiveMovies,
}) => {
  const [leftId, setLeftId] = useState<string>('dhurandhar');
  const [rightId, setRightId] = useState<string>('pushpa-2');

  const left = movies.find((m) => m.id === leftId) ?? movies[0];
  const right = movies.find((m) => m.id === rightId) ?? movies[1];

  if (!left || !right) return null;

  const sharedCast = left.cast.filter((c) =>
    right.cast.some((rc) => rc.name === c.name)
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="editorial-panel rounded-2xl p-5 sm:p-8">
        <div className="border-b border-white/10 pb-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-400">
            <GitCompare className="h-3.5 w-3.5 text-red-400" />
            Head-to-Head Comparison
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Compare Two Movies Side-by-Side
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Type any Indian or World Cinema movie name to compare Moctale scores, runtime, cast overlap, and OTT availability.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { movie: left, setId: setLeftId, side: 'Movie A', accent: 'border-red-500/40' },
            { movie: right, setId: setRightId, side: 'Movie B', accent: 'border-emerald-500/40' },
          ].map(({ movie, setId, side, accent }) => (
            <div
              key={side}
              className={`rounded-2xl border ${accent} bg-[#09090d] p-5 space-y-4`}
            >
              <MovieAutocomplete
                movies={movies}
                selectedId={movie.id}
                posterMap={posterMap}
                onSelect={(chosen) => setId(chosen.id)}
                onAddLiveMovies={onAddLiveMovies}
                placeholder={`Type to search ${side} across all movies...`}
              />

              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="mx-auto w-40 shrink-0">
                  <TheatricalPoster
                    movie={movie}
                    hydratedPosterUrl={posterMap[movie.id]}
                    size="sm"
                    showHoverActions={false}
                    onOpenDetail={() => onSelectMovie(movie)}
                  />
                </div>

                <div className="flex-1 space-y-2.5 text-xs">
                  <h3 className="font-display text-xl font-extrabold text-white">
                    {movie.title}
                  </h3>
                  <p className="font-semibold text-red-300">{movie.verdict}</p>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <span className="text-[10px] text-slate-400">IMDb Score</span>
                      <p className="mt-0.5 flex items-center gap-1 font-mono-tech text-base font-bold text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        {movie.imdbRating.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <span className="text-[10px] text-slate-400">Moctale Perfection</span>
                      <p className="mt-0.5 font-mono-tech text-base font-bold text-emerald-300">
                        {movie.moctaleMeter.perfection}%
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <span className="text-[10px] text-slate-400">Runtime</span>
                      <p className="mt-0.5 font-mono-tech font-bold text-white">
                        {Math.floor(movie.runtimeMinutes / 60)}h {movie.runtimeMinutes % 60}m
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <span className="text-[10px] text-slate-400">Director</span>
                      <p className="mt-0.5 line-clamp-1 font-bold text-white">{movie.director}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Top Trivia Highlight
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{movie.trivia[0]}</p>
              </div>

              <OTTJumpBar
                movieTitle={movie.title}
                movieYear={movie.year}
                platforms={movie.ott}
                variant="compact"
              />
            </div>
          ))}
        </div>

        {/* Cast Overlap Banner */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center text-xs text-slate-300">
          {sharedCast.length > 0 ? (
            <span>
              <strong className="text-emerald-300">Cast Crossover Detected:</strong>{' '}
              {sharedCast.map((c) => c.name).join(', ')} appear in both films!
            </span>
          ) : (
            <span>
              No direct cast overlap—great candidates for a cross-industry double feature or{' '}
              <strong className="text-orange-300">Blend AI</strong> mashup!
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
