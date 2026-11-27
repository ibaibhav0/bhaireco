import React, { useEffect, useState } from 'react';
import type { Movie } from '../types/movie';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Info,
  Layers,
  MessageSquareQuote,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

interface HeroShowcaseProps {
  featuredMovies: Movie[];
  posterMap: Record<string, string>;
  onSelectMovie: (movie: Movie) => void;
  onActivePaletteChange: (palette: [string, string, string]) => void;
  onQuickAITab: (tool: 'pick' | 'blend' | 'mood') => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  featuredMovies,
  posterMap,
  onSelectMovie,
  onActivePaletteChange,
  onQuickAITab,
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeMovie = featuredMovies[index % featuredMovies.length];

  useEffect(() => {
    if (activeMovie) {
      onActivePaletteChange(activeMovie.palette);
    }
  }, [activeMovie, onActivePaletteChange]);

  useEffect(() => {
    if (paused || featuredMovies.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, featuredMovies.length]);

  if (!activeMovie) return null;

  const topComment = activeMovie.moctaleComments[0];
  const topVoice = activeMovie.castVoices[0];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mx-auto mt-5 max-w-7xl px-4 sm:px-6"
    >
      <div className="editorial-panel relative overflow-hidden rounded-2xl p-5 sm:p-8 lg:p-10">
        {/* Ambient crimson-orange spotlight matching active film (parallax depth) */}
        <div
          className="parallax-layer pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-45"
          style={
            {
              '--parallax-speed': '-0.14',
              background:
                'radial-gradient(circle, rgba(220,38,38,0.28) 0%, rgba(249,115,22,0.09) 42%, transparent 72%)',
            } as React.CSSProperties
          }
        />
        <div
          className="parallax-layer pointer-events-none absolute -bottom-24 left-12 h-[360px] w-[360px] rounded-full opacity-35"
          style={
            {
              '--parallax-speed': '0.12',
              background:
                'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0.06) 42%, transparent 72%)',
            } as React.CSSProperties
          }
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Content */}
          <div className="lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-red-500/40 bg-red-600/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-red-300">
                Featured • {activeMovie.verdict}
              </span>
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                {activeMovie.language} • {activeMovie.year}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
              {activeMovie.title}
            </h1>

            <p className="mt-2.5 max-w-2xl text-sm font-medium text-red-200/95 sm:text-base">
              {activeMovie.quickVerdictLine}
            </p>
            <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-slate-300/90">
              {activeMovie.synopsis}
            </p>

            {/* Quick Telemetry */}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/15 px-2.5 py-1 font-mono-tech text-orange-200">
                <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                IMDb {activeMovie.imdbRating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
                Moctale {activeMovie.moctaleMeter.perfection}% Perfection ({activeMovie.moctaleMeter.totalVotes} votes)
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono-tech">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {Math.floor(activeMovie.runtimeMinutes / 60)}h {activeMovie.runtimeMinutes % 60}m
              </span>
            </div>

            {/* Highlighted Cast Voice & Moctale Snippet */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {topVoice && (
                <div className="rounded-xl border border-white/10 bg-[#08080b] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-orange-300">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-red-400" />
                    Cast Note • {topVoice.speaker}
                  </div>
                  <p className="line-clamp-2 text-xs italic leading-relaxed text-slate-200">
                    “{topVoice.quote}”
                  </p>
                </div>
              )}

              {topComment && (
                <div className="rounded-xl border border-white/10 bg-[#08080b] p-3.5">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    <span>Moctale Review • {topComment.author}</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5">{topComment.verdict}</span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-200">
                    {topComment.comment}
                  </p>
                </div>
              )}
            </div>

            {/* Direct OTT Streaming Jump + Full Intel CTA */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectMovie(activeMovie)}
                className="fluid-btn inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500"
              >
                <Info className="h-4 w-4" />
                Cast, Trivia & Moctale Reviews
              </button>

              <OTTJumpBar
                movieTitle={activeMovie.title}
                movieYear={activeMovie.year}
                platforms={activeMovie.ott}
                variant="compact"
              />
            </div>

            {/* Clean Editorial Shortcut Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-xs">
              <span className="text-slate-400">Tools:</span>
              <button
                type="button"
                onClick={() => onQuickAITab('pick')}
                className="fluid-pill inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-medium text-slate-200 hover:border-red-500/50 hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-red-400" />
                Pick For Me
              </button>
              <button
                type="button"
                onClick={() => onQuickAITab('blend')}
                className="fluid-pill inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-medium text-slate-200 hover:border-orange-400/50 hover:text-white"
              >
                <Layers className="h-3.5 w-3.5 text-orange-400" />
                Blend 2 Films
              </button>
              <button
                type="button"
                onClick={() => onQuickAITab('mood')}
                className="fluid-pill inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-medium text-slate-200 hover:border-emerald-400/50 hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-emerald-400" />
                Mood Selector
              </button>
            </div>
          </div>

          {/* Right Poster Spotlight */}
          <div className="mx-auto w-56 sm:w-64 lg:col-span-4 lg:w-72">
            <TheatricalPoster
              movie={activeMovie}
              hydratedPosterUrl={posterMap[activeMovie.id]}
              size="lg"
              showHoverActions={false}
              onOpenDetail={() => onSelectMovie(activeMovie)}
            />
          </div>
        </div>

        {/* Hero Carousel Controls */}
        <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <div className="flex items-center gap-1.5">
            {featuredMovies.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Spotlight ${m.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index
                    ? 'w-8 bg-red-500'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length)
              }
              className="rounded-lg border border-white/12 bg-white/[0.04] p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
              aria-label="Previous spotlight"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % featuredMovies.length)}
              className="rounded-lg border border-white/12 bg-white/[0.04] p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
              aria-label="Next spotlight"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
