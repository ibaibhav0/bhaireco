import React, { useEffect, useState } from 'react';
import { fetchServiceHealth, type ServiceHealthPayload } from '../services/apiClient';
import { getSavedTmdbKey, saveTmdbKey } from '../services/posterService';
import type { Movie } from '../types/movie';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import { Activity, Bookmark, Clock, Key, Sparkles, Trash2, X } from 'lucide-react';

interface WatchlistDrawerProps {
  isOpen: boolean;
  watchlistIds: string[];
  movies: Movie[];
  posterMap: Record<string, string>;
  onClose: () => void;
  onRemove: (movieId: string) => void;
  onSelectMovie: (movie: Movie) => void;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  isOpen,
  watchlistIds,
  movies,
  posterMap,
  onClose,
  onRemove,
  onSelectMovie,
}) => {
  if (!isOpen) return null;

  const saved = watchlistIds
    .map((id) => movies.find((m) => m.id === id))
    .filter((m): m is Movie => Boolean(m));

  const totalMins = saved.reduce((acc, m) => acc + m.runtimeMinutes, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/85"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel flex h-full w-full max-w-md flex-col overflow-y-auto p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-white">
              <Bookmark className="h-5 w-5 text-amber-400" />
              Weekend Binge Queue
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {saved.length} titles • {Math.floor(totalMins / 60)}h {totalMins % 60}m total runtime
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
            aria-label="Close queue"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-3">
          {saved.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-xs text-slate-400">
              Your watchlist queue is empty. Tap the bookmark icon on any poster to plan your next binge night!
            </div>
          ) : (
            saved.map((m) => (
              <div
                key={m.id}
                className="flex gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"
              >
                <div className="w-16 shrink-0">
                  <TheatricalPoster
                    movie={m}
                    hydratedPosterUrl={posterMap[m.id]}
                    size="sm"
                    showHoverActions={false}
                    onOpenDetail={() => {
                      onClose();
                      onSelectMovie(m);
                    }}
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectMovie(m);
                      }}
                      className="text-left font-display text-sm font-bold text-white hover:text-orange-300"
                    >
                      {m.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(m.id)}
                      className="text-slate-500 hover:text-orange-400"
                      aria-label={`Remove ${m.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <OTTJumpBar
                    movieTitle={m.title}
                    movieYear={m.year}
                    platforms={m.ott.slice(0, 1)}
                    variant="compact"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  animatedBgEnabled: boolean;
  onToggleAnimatedBg: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  animatedBgEnabled,
  onToggleAnimatedBg,
  onClose,
}) => {
  const [tmdbKey, setTmdbKey] = useState(getSavedTmdbKey());
  const [savedNotice, setSavedNotice] = useState(false);
  const [health, setHealth] = useState<ServiceHealthPayload | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchServiceHealth().then((data) => {
      if (active && data) setHealth(data);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveTmdbKey(tmdbKey);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-red-400" />
            <h2 className="font-display text-xl font-bold text-white">
              BhaiReco Settings &amp; Backend Health
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/10 p-1.5 text-slate-200 hover:border-red-500/40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Backend API Telemetry */}
        <div className="rounded-xl border border-white/10 bg-[#08080b] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              API Runtime Telemetry
            </span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-300">
              {health ? `${health.status.toUpperCase()} • ${health.runtime}` : 'Checking /api/health...'}
            </span>
          </div>
          {health && (
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
                <div className="font-mono-tech text-sm font-bold text-white">
                  {health.catalog.total}
                </div>
                <div className="text-[10px] text-slate-400">Indexed Films</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
                <div className="font-mono-tech text-sm font-bold text-red-300">
                  {health.posterCache.size}
                </div>
                <div className="text-[10px] text-slate-400">Cached Posters</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
                <div className="font-mono-tech text-sm font-bold text-emerald-300">
                  {Math.round(health.posterCache.hitRate * 100)}%
                </div>
                <div className="text-[10px] text-slate-400">Cache Hit Ratio</div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#08080b] p-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-red-400" />
              Ambient Crimson &amp; Emerald Backdrop
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Toggle the live interactive wave canvas and ambient backdrop
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleAnimatedBg}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              animatedBgEnabled
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-white/10 text-slate-300'
            }`}
          >
            {animatedBgEnabled ? 'Active' : 'Paused'}
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-3 rounded-2xl border border-white/10 bg-black/35 p-4">
          <label className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Key className="h-4 w-4 text-amber-400" />
            Optional: Free TMDB API v3 Key (Unlocks 100,000+ Live Indian & Global Films)
          </label>
          <p className="text-[11px] text-slate-400">
            Works great out-of-the-box via Wikipedia Open Cinema Index without any key! Adding your free TMDB v3 key enables full TMDB search & high-res stills.
          </p>
          <input
            type="text"
            value={tmdbKey}
            onChange={(e) => setTmdbKey(e.target.value)}
            placeholder="Paste optional TMDB API key..."
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-emerald-300">
              {savedNotice ? 'Saved to browser!' : ''}
            </span>
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Save Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
