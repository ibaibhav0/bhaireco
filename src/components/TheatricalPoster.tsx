import React, { useEffect, useState } from 'react';
import { OTT_PLATFORMS } from '../data/ottPlatforms';
import { fetchSinglePosterFallback } from '../services/posterService';
import type { Movie } from '../types/movie';
import { Sparkles, Bookmark, ExternalLink } from 'lucide-react';

interface TheatricalPosterProps {
  movie: Movie;
  hydratedPosterUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  showHoverActions?: boolean;
  showDetailsBelow?: boolean;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (e: React.MouseEvent, movieId: string) => void;
  onOpenDetail?: () => void;
  className?: string;
}

export const TheatricalPoster: React.FC<TheatricalPosterProps> = ({
  movie,
  hydratedPosterUrl,
  size = 'md',
  showHoverActions = true,
  showDetailsBelow,
  isInWatchlist = false,
  onToggleWatchlist,
  onOpenDetail,
  className = '',
}) => {
  const [fallbackState, setFallbackState] = useState<{ id: string; url: string } | null>(null);
  const [imgState, setImgState] = useState<{
    url: string;
    loaded: boolean;
    failed: boolean;
  } | null>(null);

  const fallbackUrl = fallbackState?.id === movie.id ? fallbackState.url : null;
  const resolvedUrl =
    movie.livePosterUrl || hydratedPosterUrl || fallbackUrl || null;
  const imgLoaded = Boolean(resolvedUrl && imgState?.url === resolvedUrl && imgState.loaded);
  const imgFailed = Boolean(resolvedUrl && imgState?.url === resolvedUrl && imgState.failed);

  useEffect(() => {
    if (!movie.livePosterUrl && !hydratedPosterUrl && !fallbackUrl) {
      let mounted = true;
      fetchSinglePosterFallback(movie).then((url) => {
        if (mounted && url) setFallbackState({ id: movie.id, url });
      });
      return () => {
        mounted = false;
      };
    }
  }, [movie, hydratedPosterUrl, fallbackUrl]);

  const [c1, c2, c3] = movie.palette;
  const primaryOtt = movie.ott[0];
  const primaryPlatform = primaryOtt ? OTT_PLATFORMS[primaryOtt.platform] : null;

  // Render clean details below poster only on full browsing cards (never cramping tiny thumbnails)
  const shouldShowFooter = showDetailsBelow ?? (size === 'md' && showHoverActions);
  const showCornerControls = size !== 'sm';

  return (
    <div
      onClick={onOpenDetail}
      className={`poster-card-perf fluid-card group flex w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f] shadow-lg will-change-transform ${
        onOpenDetail ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Full Uncropped Poster Frame */}
      <div
        className="relative aspect-[2/3] w-full overflow-hidden"
        style={{
          background: `radial-gradient(circle at 30% 25%, ${c1}55 0%, transparent 65%), radial-gradient(circle at 75% 80%, ${c2}44 0%, transparent 65%), linear-gradient(160deg, #090b13 0%, ${c3}33 50%, #05060b 100%)`,
        }}
      >
        {/* Fallback Theatrical Typography Art (Fades out completely once real poster loads) */}
        <div
          className={`absolute inset-0 z-0 flex flex-col justify-between p-3 select-none transition-opacity duration-300 ${
            imgLoaded ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex items-center justify-between gap-1 text-[9px] font-semibold uppercase tracking-widest text-white/80">
            <span className="rounded bg-black/50 px-1.5 py-0.5">{movie.language}</span>
            <span className="font-mono-tech text-white/75">{movie.year}</span>
          </div>

          <div className="my-auto flex flex-col items-center px-1 text-center">
            <h4
              className={`font-cinema font-bold uppercase tracking-wide text-white drop-shadow ${
                size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-xl' : 'text-sm'
              }`}
            >
              {movie.title}
            </h4>
            {size !== 'sm' && (
              <p className="mt-1 line-clamp-2 text-[10px] italic text-white/70">
                {movie.tagline}
              </p>
            )}
          </div>

          {size !== 'sm' && (
            <div className="border-t border-white/15 pt-1.5 text-center text-[9px] uppercase tracking-widest text-white/65">
              Dir. {movie.director}
            </div>
          )}
        </div>

        {/* Real Official Poster Image: object-contain guarantees 100% full poster visibility without edge cropping */}
        {resolvedUrl && !imgFailed && (
          <img
            src={resolvedUrl}
            alt={`${movie.title} (${movie.year}) poster`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgState({ url: resolvedUrl, loaded: true, failed: false })}
            onError={() => setImgState({ url: resolvedUrl, loaded: false, failed: true })}
            className={`relative z-10 h-full w-full object-contain p-0.5 transition-transform duration-300 group-hover:scale-[1.02] ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Lightweight Corner Badges ONLY (Never covers poster faces or title) */}
        {showCornerControls && (
          <div className="pointer-events-none absolute left-2 right-2 top-2 z-20 flex items-start justify-between gap-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/80 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              <Sparkles className="h-2.5 w-2.5" />
              {movie.imdbRating.toFixed(1)}
            </span>

            {onToggleWatchlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist(e, movie.id);
                }}
                aria-label={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                className={`fluid-pill pointer-events-auto rounded-full border p-1.5 ${
                  isInWatchlist
                    ? 'border-red-400/70 bg-red-600 text-white'
                    : 'border-white/20 bg-black/80 text-white/80 hover:border-red-400/60 hover:text-white'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isInWatchlist ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Clean Details Section BELOW the Poster (Unobstructed Artwork) */}
      {shouldShowFooter && (
        <div className="flex flex-1 flex-col justify-between gap-2 border-t border-white/10 bg-[#0c0c11] p-3">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                {movie.moctaleMeter.perfection}% Perfection
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                {movie.language}
              </span>
            </div>

            <h3 className="line-clamp-1 font-display text-sm font-bold text-white transition-colors group-hover:text-red-300">
              {movie.title}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {movie.year} • {movie.genres.slice(0, 2).join(' / ')}
            </p>
          </div>

          {showHoverActions && primaryPlatform && (
            <a
              href={
                primaryOtt.directUrl ||
                primaryPlatform.buildWatchUrl(movie.title, movie.year)
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={`inline-flex w-full items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${primaryPlatform.bgClass} ${primaryPlatform.borderClass} ${primaryPlatform.textClass}`}
            >
              <span>Watch on {primaryPlatform.name}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};
