import React, { useEffect, useMemo, useState } from 'react';
import { searchAllIndianMoviesLive } from '../services/posterService';
import type { Movie } from '../types/movie';
import { Globe, Loader2, Search, Sparkles, X } from 'lucide-react';

interface CommandSearchModalProps {
  isOpen: boolean;
  movies: Movie[];
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onAddLiveMovies: (fetched: Movie[]) => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  isOpen,
  movies,
  onClose,
  onSelectMovie,
  onAddLiveMovies,
}) => {
  const [query, setQuery] = useState('');
  const [liveResults, setLiveResults] = useState<Movie[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return movies.slice(0, 8);
    return movies
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.language.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q)) ||
          m.cast.some((c) => c.name.toLowerCase().includes(q)) ||
          m.iconicDialogue.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, movies]);

  const handleLiveSearch = async () => {
    if (!query.trim()) return;
    setLoadingLive(true);
    const fetched = await searchAllIndianMoviesLive(query);
    setLiveResults(fetched);
    if (fetched.length > 0) {
      onAddLiveMovies(fetched);
    }
    setLoadingLive(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 p-4 pt-16"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-5 w-5 text-red-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && localMatches.length === 0) {
                handleLiveSearch();
              }
            }}
            placeholder="Search any Indian movie, actor, dialogue, director, or OTT..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          {query.trim() && (
            <button
              type="button"
              onClick={handleLiveSearch}
              disabled={loadingLive}
              className="fluid-btn inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50"
            >
              {loadingLive ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span>Search All India Live</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {/* Curated Matches */}
          <div>
            <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {query.trim()
                ? `Curated Vault Matches (${localMatches.length})`
                : 'Trending Indian & Global Spotlight'}
            </p>
            <div className="space-y-1">
              {localMatches.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectMovie(m);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/10"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {m.title}
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                        {m.language} • {m.year}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Dir. {m.director} • {m.cast.slice(0, 2).map((c) => c.name).join(', ')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {m.moctaleMeter.perfection}%
                  </span>
                </button>
              ))}
              {localMatches.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center text-xs text-slate-300">
                  Not in the quick starter list? Click{' '}
                  <button
                    type="button"
                    onClick={handleLiveSearch}
                    className="font-bold text-orange-300 underline"
                  >
                    Search All India Live
                  </button>{' '}
                  to pull it straight from the Open Indian Cinema Index!
                </div>
              )}
            </div>
          </div>

          {/* Live Online Results */}
          {liveResults.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Live Indian Cinema Index Results ({liveResults.length})
              </p>
              <div className="space-y-1">
                {liveResults.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectMovie(m);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.05] px-3 py-2.5 text-left transition hover:bg-emerald-500/15"
                  >
                    <div>
                      <span className="font-display text-sm font-bold text-white">
                        {m.title}
                      </span>
                      <span className="ml-2 text-xs text-emerald-300">
                        {m.language} • {m.year}
                      </span>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                        {m.synopsis}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-200">
                      Open + Stream
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
