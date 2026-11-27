import React, { useEffect, useMemo, useRef, useState } from 'react';
import { searchAllIndianMoviesLive } from '../services/posterService';
import type { Movie } from '../types/movie';
import { Globe, Loader2, Search, Sparkles, X } from 'lucide-react';

interface MovieAutocompleteProps {
  movies: Movie[];
  selectedId: string;
  posterMap?: Record<string, string>;
  onSelect: (movie: Movie) => void;
  onAddLiveMovies?: (fetched: Movie[]) => void;
  placeholder?: string;
  prefixLabel?: string;
  className?: string;
}

export const MovieAutocomplete: React.FC<MovieAutocompleteProps> = ({
  movies,
  selectedId,
  posterMap = {},
  onSelect,
  onAddLiveMovies,
  placeholder = 'Type any movie name, actor, or language...',
  prefixLabel,
  className = '',
}) => {
  const selectedMovie = movies.find((m) => m.id === selectedId) ?? movies[0];

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [liveState, setLiveState] = useState<{ query: string; items: Movie[] }>({
    query: '',
    items: [],
  });
  const [loadingLive, setLoadingLive] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search across ALL global & Indian films when typing 3+ chars
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 3) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoadingLive(true);
      const fetched = await searchAllIndianMoviesLive(trimmed);
      if (!cancelled) {
        setLiveState({ query: trimmed, items: fetched });
        setLoadingLive(false);
      }
    }, 420);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, isOpen]);

  const liveMatches = useMemo(() => {
    const trimmed = query.trim();
    return isOpen && trimmed.length >= 3 && liveState.query === trimmed
      ? liveState.items
      : [];
  }, [isOpen, query, liveState]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    let local: Movie[];

    if (!q) {
      local = movies.slice(0, 14);
    } else {
      local = movies
        .filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
            m.language.toLowerCase().includes(q) ||
            m.director.toLowerCase().includes(q) ||
            m.cast.some((c) => c.name.toLowerCase().includes(q))
        )
        .sort((a, b) => {
          const aStarts = a.title.toLowerCase().startsWith(q) ? 1 : 0;
          const bStarts = b.title.toLowerCase().startsWith(q) ? 1 : 0;
          if (aStarts !== bStarts) return bStarts - aStarts;
          return b.moctaleMeter.perfection - a.moctaleMeter.perfection;
        })
        .slice(0, 14);
    }

    const seen = new Set(local.map((m) => m.title.toLowerCase()));
    const extraLive = liveMatches.filter((lm) => !seen.has(lm.title.toLowerCase()));
    return [...local, ...extraLive].slice(0, 18);
  }, [query, movies, liveMatches]);

  const handleChoose = (movie: Movie) => {
    if (movie.isLiveFetched && onAddLiveMovies) {
      onAddLiveMovies([movie]);
    }
    onSelect(movie);
    setIsOpen(false);
    setQuery('');
    setLiveState({ query: '', items: [] });
  };

  const handleManualLiveFetch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoadingLive(true);
    const fetched = await searchAllIndianMoviesLive(trimmed);
    setLiveState({ query: trimmed, items: fetched });
    if (fetched.length > 0 && onAddLiveMovies) {
      onAddLiveMovies(fetched);
    }
    setLoadingLive(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(i + 1, Math.max(0, suggestions.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = suggestions[highlightIdx];
      if (chosen) handleChoose(chosen);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const displayText = selectedMovie
    ? `${prefixLabel ? `${prefixLabel} ` : ''}${selectedMovie.title} (${selectedMovie.language}, ${selectedMovie.year})`
    : '';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-red-400" />
        <input
          ref={inputRef}
          type="text"
          value={isOpen ? query : displayText}
          onFocus={() => {
            setIsOpen(true);
            setQuery('');
            setHighlightIdx(0);
          }}
          onChange={(e) => {
            setIsOpen(true);
            setQuery(e.target.value);
            setHighlightIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-xl border border-white/15 bg-[#0b0b0f] py-2.5 pl-10 pr-9 text-sm font-medium text-white placeholder-slate-400 transition-colors focus:border-red-500 focus:outline-none"
        />

        {loadingLive ? (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-red-400" />
        ) : isOpen && query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {/* Live Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-white/15 bg-[#0b0b0f] p-1.5 shadow-2xl">
          {suggestions.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400 space-y-2">
              <p>No local match for “{query}”.</p>
              {query.trim() && (
                <button
                  type="button"
                  onClick={handleManualLiveFetch}
                  className="fluid-btn inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Search All Movies Online
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>
                  {query.trim()
                    ? `Suggestions (${suggestions.length})`
                    : `All Movies (${movies.length} in vault — type to filter or search online)`}
                </span>
                {query.trim() && (
                  <button
                    type="button"
                    onClick={handleManualLiveFetch}
                    className="inline-flex items-center gap-1 text-red-400 hover:text-orange-300"
                  >
                    <Globe className="h-3 w-3" />
                    Fetch More
                  </button>
                )}
              </div>

              {suggestions.map((m, idx) => {
                const thumb = m.livePosterUrl || posterMap[m.id];
                const isSelected = m.id === selectedId;
                const isHighlighted = idx === highlightIdx;

                return (
                  <button
                    key={m.id}
                    type="button"
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => handleChoose(m)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      isHighlighted
                        ? 'bg-red-600/20 text-white'
                        : isSelected
                          ? 'bg-emerald-500/15 text-white'
                          : 'text-slate-200 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className="h-9 w-6 shrink-0 overflow-hidden rounded border border-white/15 bg-[#0e1511]"
                        style={{
                          background: `linear-gradient(150deg, ${m.palette[0]}66, ${m.palette[1]}44)`,
                        }}
                      >
                        {thumb && (
                          <img
                            src={thumb}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                            {m.title}
                          </span>
                          {m.isLiveFetched && (
                            <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                              Live
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-slate-400">
                          {m.language} • {m.year} • Dir. {m.director}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-0.5 font-mono-tech text-amber-300">
                        <Sparkles className="h-3 w-3" />
                        {m.imdbRating.toFixed(1)}
                      </span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-300">
                        {m.moctaleMeter.perfection}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};
