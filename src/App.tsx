import { useEffect, useMemo, useRef, useState } from 'react';
import { ActorDrawer } from './components/ActorDrawer';
import { AIToolsHub } from './components/AIToolsHub';
import { AnimatedBackground } from './components/AnimatedBackground';
import { CommandSearchModal } from './components/CommandSearchModal';
import { CompareView } from './components/CompareView';
import { FluidCinemaLoader } from './components/FluidCinemaLoader';
import { HeroShowcase } from './components/HeroShowcase';
import { MovieDetailModal } from './components/MovieDetailModal';
import { MovieMapExplorer } from './components/MovieMapExplorer';
import { Navbar, type ActiveTab } from './components/Navbar';
import { OTTJumpBar } from './components/OTTJumpBar';
import { TheatricalPoster } from './components/TheatricalPoster';
import { TriviaQuizView } from './components/TriviaQuizView';
import { UpcomingCountdownRing } from './components/UpcomingCountdownRing';
import { SettingsModal, WatchlistDrawer } from './components/UtilityModals';
import { WatchOrdersView } from './components/WatchOrdersView';
import { ALL_CURATED_MOVIES } from './data/movies';
import { INDUSTRY_META, OTT_PLATFORMS } from './data/ottPlatforms';
import {
  hydrateMoviePosters,
  searchAllIndianMoviesLive,
} from './services/posterService';
import type {
  IndustryId,
  MoctaleBadge,
  MoctaleComment,
  Movie,
  OTTPlatformId,
} from './types/movie';
import {
  Award,
  Film,
  Globe,
  Loader2,
  MessageSquareQuote,
  Search,
  Tv,
} from 'lucide-react';

const STORAGE_WATCHLIST = 'bhaireco_watchlist_v1';
const STORAGE_WATCHED = 'bhaireco_watched_v1';
const STORAGE_COMMENTS = 'bhaireco_comments_v1';
const STORAGE_UPVOTES = 'bhaireco_upvotes_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

type IndustryFilter = 'all' | 'salman' | IndustryId;
type MoctaleFilter = 'all' | 'perfection-goforit' | 'perfection';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [aiInitialTool, setAiInitialTool] = useState<'pick' | 'blend' | 'mood'>('pick');

  const [liveMovies, setLiveMovies] = useState<Movie[]>([]);
  const [posterMap, setPosterMap] = useState<Record<string, string>>({});
  const [accentPalette, setAccentPalette] = useState<[string, string, string]>([
    '#dc2626',
    '#f97316',
    '#10b981',
  ]);
  const [animatedBgEnabled, setAnimatedBgEnabled] = useState(true);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  // Filters on Discover
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryFilter>('all');
  const [selectedMoctaleTier, setSelectedMoctaleTier] = useState<MoctaleFilter>('all');
  const [selectedOtt, setSelectedOtt] = useState<'all' | OTTPlatformId>('all');
  const [sortBy, setSortBy] = useState<'moctale' | 'imdb' | 'newest'>('moctale');
  const [quickQuery, setQuickQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(30);
  const [loadingLiveInline, setLoadingLiveInline] = useState(false);

  // Modals & Drawers
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const [activeActor, setActiveActor] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persistent Local State
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_WATCHLIST, ['bajrangi-bhaijaan', 'dhurandhar'])
  );
  const [watchedIds, setWatchedIds] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_WATCHED, ['kaithi'])
  );
  const [userComments, setUserComments] = useState<Record<string, MoctaleComment[]>>(() =>
    readStored<Record<string, MoctaleComment[]>>(STORAGE_COMMENTS, {})
  );
  const [upvotedIds, setUpvotedIds] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_UPVOTES, [])
  );

  const allMovies = useMemo(() => {
    const map = new Map<string, Movie>();
    ALL_CURATED_MOVIES.forEach((m) => map.set(m.id, m));
    liveMovies.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [liveMovies]);

  // Batch hydrate real posters
  useEffect(() => {
    hydrateMoviePosters(allMovies, setPosterMap);
  }, [allMovies]);

  // Global Ctrl+K Search Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Fluid passive scroll indicator bar (zero state re-renders)
  useEffect(() => {
    const updateScroll = () => {
      if (!scrollBarRef.current) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollBarRef.current.style.transform = `scaleX(${ratio})`;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem(STORAGE_WATCHLIST, JSON.stringify(watchlistIds));
  }, [watchlistIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_WATCHED, JSON.stringify(watchedIds));
  }, [watchedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_COMMENTS, JSON.stringify(userComments));
  }, [userComments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_UPVOTES, JSON.stringify(upvotedIds));
  }, [upvotedIds]);

  const toggleWatchlist = (movieId: string) => {
    setWatchlistIds((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const toggleWatched = (movieId: string) => {
    setWatchedIds((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const handleUpvoteComment = (commentId: string) => {
    setUpvotedIds((prev) =>
      prev.includes(commentId) ? prev.filter((id) => id !== commentId) : [...prev, commentId]
    );
  };

  const handleAddComment = (
    movieId: string,
    author: string,
    verdict: MoctaleBadge,
    text: string
  ) => {
    const entry: MoctaleComment = {
      id: `user-${Date.now()}`,
      author,
      handle: `@${author.toLowerCase().replace(/[^a-z0-9]/g, '') || 'cinephile'}`,
      verdict,
      comment: text,
      upvotes: 1,
      tag: 'Community Voice',
      createdAt: 'Just now',
    };
    setUserComments((prev) => ({
      ...prev,
      [movieId]: [entry, ...(prev[movieId] ?? [])],
    }));
  };

  const handleAddLiveMovies = (fetched: Movie[]) => {
    setLiveMovies((prev) => {
      const next = new Map(prev.map((m) => [m.id, m]));
      fetched.forEach((f) => next.set(f.id, f));
      return Array.from(next.values());
    });
  };

  const handleInlineLiveSearch = async () => {
    if (!quickQuery.trim()) return;
    setLoadingLiveInline(true);
    const results = await searchAllIndianMoviesLive(quickQuery);
    handleAddLiveMovies(results);
    setLoadingLiveInline(false);
  };

  const featuredHeroMovies = useMemo(() => {
    const ids = [
      'bajrangi-bhaijaan',
      'dhurandhar',
      'chhaava',
      'pushpa-2',
      'the-dark-knight',
      'sultan',
      'manjummel-boys',
      'maharaja',
      'the-godfather',
      'rrr',
    ];
    return ids
      .map((id) => allMovies.find((m) => m.id === id))
      .filter((m): m is Movie => Boolean(m));
  }, [allMovies]);

  const salmanCount = useMemo(
    () =>
      allMovies.filter((m) =>
        m.cast.some((c) => c.name.toLowerCase().includes('salman khan'))
      ).length,
    [allMovies]
  );

  const filteredMovies = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    return allMovies
      .filter((m) => {
        if (selectedIndustry === 'salman') {
          if (!m.cast.some((c) => c.name.toLowerCase().includes('salman khan'))) {
            return false;
          }
        } else if (selectedIndustry !== 'all' && m.industry !== selectedIndustry) {
          return false;
        }

        if (selectedMoctaleTier === 'perfection' && m.moctaleMeter.perfection < 70) {
          return false;
        }
        if (
          selectedMoctaleTier === 'perfection-goforit' &&
          m.moctaleMeter.perfection + m.moctaleMeter.goForIt < 80
        ) {
          return false;
        }

        if (selectedOtt !== 'all' && !m.ott.some((o) => o.platform === selectedOtt)) {
          return false;
        }
        if (q) {
          const hit =
            m.title.toLowerCase().includes(q) ||
            m.language.toLowerCase().includes(q) ||
            m.director.toLowerCase().includes(q) ||
            m.genres.some((g) => g.toLowerCase().includes(q)) ||
            m.cast.some((c) => c.name.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'moctale') return b.moctaleMeter.perfection - a.moctaleMeter.perfection;
        if (sortBy === 'imdb') return b.imdbRating - a.imdbRating;
        return b.year - a.year;
      });
  }, [allMovies, selectedIndustry, selectedMoctaleTier, selectedOtt, sortBy, quickQuery]);

  const openAITool = (tool: 'pick' | 'blend' | 'mood') => {
    setAiInitialTool(tool);
    setActiveTab('ai-tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const spotlightCastAndComments = useMemo(() => {
    const pickIds = [
      'bajrangi-bhaijaan',
      'dhurandhar',
      'the-godfather',
      'manjummel-boys',
      'maharaja',
      'memories-of-murder',
    ];
    return pickIds
      .map((id) => allMovies.find((m) => m.id === id))
      .filter((m): m is Movie => Boolean(m));
  }, [allMovies]);

  return (
    <div className="relative min-h-screen text-slate-100">
      <FluidCinemaLoader totalMovies={allMovies.length} />

      {/* Top Fluid Red-Orange-Emerald Scroll Meter */}
      <div
        ref={scrollBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-red-600 via-orange-500 to-emerald-500 will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />

      <AnimatedBackground
        accentPalette={accentPalette}
        enabled={animatedBgEnabled}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWatchlist={() => setWatchlistOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          watchlistCount={watchlistIds.length}
        />

        <main className="flex-1 pb-16">
          <div key={activeTab} className="fluid-enter">
          {activeTab === 'discover' && (
            <>
              {/* Rotating Circular Upcoming Movies Countdown Radar */}
              <UpcomingCountdownRing />

              <HeroShowcase
                featuredMovies={featuredHeroMovies}
                posterMap={posterMap}
                onSelectMovie={setActiveMovie}
                onActivePaletteChange={setAccentPalette}
                onQuickAITab={openAITool}
              />

              {/* Industry Showcase, Moctale Hall of Fame & OTT Filters */}
              <section className="mx-auto mt-10 max-w-7xl space-y-4 px-4 sm:px-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-red-400">
                      <Film className="h-3.5 w-3.5 text-red-500" />
                      Indian, Salman Khan & World Cinema Vault
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                      Browse All Industries & Global Classics
                    </h2>
                  </div>

                  {/* Quick Inline Filter + Live Index Trigger */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex items-center">
                      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-red-400" />
                      <input
                        type="text"
                        value={quickQuery}
                        onChange={(e) => {
                          setQuickQuery(e.target.value);
                          setVisibleCount(30);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleInlineLiveSearch();
                        }}
                        placeholder="Title, actor, language..."
                        className="w-56 rounded-xl border border-white/15 bg-[#0b0b0f] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-red-500 focus:outline-none sm:w-64"
                      />
                    </div>

                    {quickQuery.trim() && (
                      <button
                        type="button"
                        onClick={handleInlineLiveSearch}
                        disabled={loadingLiveInline}
                        className="fluid-btn inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500"
                      >
                        {loadingLiveInline ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Globe className="h-3.5 w-3.5" />
                        )}
                        Fetch Live Online
                      </button>
                    )}

                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as typeof sortBy);
                        setVisibleCount(30);
                      }}
                      className="rounded-xl border border-white/15 bg-[#0b0b0f] px-3 py-2 text-xs font-medium text-slate-200 focus:border-red-500 focus:outline-none"
                    >
                      <option value="moctale">Sort: Moctale Perfection %</option>
                      <option value="imdb">Sort: IMDb Highest</option>
                      <option value="newest">Sort: Latest Releases</option>
                    </select>
                  </div>
                </div>

                {/* Industry & Collection Pills */}
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                  {(['all', 'salman', 'global', 'hindi', 'telugu', 'tamil', 'malayalam', 'kannada', 'regional'] as const).map(
                    (ind) => {
                      const active = selectedIndustry === ind;
                      const label =
                        ind === 'salman'
                          ? 'Salman Khan (Bhaijaan)'
                          : INDUSTRY_META[ind].label;
                      const count =
                        ind === 'all'
                          ? allMovies.length
                          : ind === 'salman'
                            ? salmanCount
                            : allMovies.filter((m) => m.industry === ind).length;

                      return (
                        <button
                          key={ind}
                          type="button"
                          onClick={() => {
                            setSelectedIndustry(ind);
                            setVisibleCount(30);
                          }}
                          className={`fluid-pill inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                            active
                              ? 'border-red-500 bg-red-600 text-white'
                              : 'border-white/10 bg-[#0b0b0f] text-slate-300 hover:border-red-500/40 hover:text-white'
                          }`}
                        >
                          <span>{label}</span>
                          <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono-tech text-[10px]">
                            {count}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Moctale Meter Tier Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0b0f] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 pr-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      <Award className="h-3.5 w-3.5 text-orange-400" />
                      Moctale Meter:
                    </span>
                    {[
                      { id: 'all', label: 'All Titles' },
                      { id: 'perfection-goforit', label: 'Perfection + Go For It (Best Till Date)' },
                      { id: 'perfection', label: 'Perfection Only (70%+)' },
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => {
                          setSelectedMoctaleTier(tier.id as MoctaleFilter);
                          setVisibleCount(30);
                        }}
                        className={`fluid-pill rounded-lg px-2.5 py-1 text-xs font-medium ${
                          selectedMoctaleTier === tier.id
                            ? 'bg-emerald-500 font-semibold text-slate-950'
                            : 'bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* OTT Streaming Jump Filter Bar */}
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0b0b0f] p-3">
                  <span className="inline-flex items-center gap-1.5 pr-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300">
                    <Tv className="h-3.5 w-3.5 text-red-400" />
                    Streaming On:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOtt('all');
                      setVisibleCount(30);
                    }}
                    className={`fluid-pill rounded-lg px-2.5 py-1 text-xs font-medium ${
                      selectedOtt === 'all'
                        ? 'bg-red-600 font-semibold text-white'
                        : 'bg-white/[0.04] text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    All Platforms
                  </button>
                  {(
                    [
                      'netflix',
                      'prime',
                      'jiohotstar',
                      'sonyliv',
                      'zee5',
                      'sunnxt',
                      'aha',
                      'hoichoi',
                      'chaupal',
                      'youtube',
                      'mubi',
                    ] as OTTPlatformId[]
                  ).map((pid) => {
                    const meta = OTT_PLATFORMS[pid];
                    const active = selectedOtt === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => {
                          setSelectedOtt(active ? 'all' : pid);
                          setVisibleCount(30);
                        }}
                        className={`fluid-pill rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          active
                            ? `${meta.bgClass} ${meta.borderClass} ${meta.textClass} ring-1 ring-white/30`
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-red-500/35 hover:bg-white/10'
                        }`}
                      >
                        {meta.name}
                      </button>
                    );
                  })}
                </div>

                {/* Movie Posters Grid */}
                {filteredMovies.length === 0 ? (
                  <div className="editorial-panel rounded-2xl p-10 text-center space-y-3">
                    <p className="text-base font-semibold text-white">
                      No exact local match for “{quickQuery}” under this filter.
                    </p>
                    <p className="text-xs text-slate-400">
                      Search the live index to pull this movie with poster, synopsis, and streaming links.
                    </p>
                    <button
                      type="button"
                      onClick={handleInlineLiveSearch}
                      disabled={loadingLiveInline}
                      className="fluid-btn inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      {loadingLiveInline ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Globe className="h-4 w-4" />
                      )}
                      Search Global & Indian Live Index
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        Showing{' '}
                        <strong className="font-mono-tech text-slate-200">
                          {Math.min(visibleCount, filteredMovies.length)}
                        </strong>{' '}
                        of{' '}
                        <strong className="font-mono-tech text-emerald-300">
                          {filteredMovies.length}
                        </strong>{' '}
                        movies
                      </span>
                      {visibleCount > 30 && (
                        <button
                          type="button"
                          onClick={() => setVisibleCount(30)}
                          className="font-medium text-red-400 hover:text-red-300"
                        >
                          Collapse to top 30
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                      {filteredMovies.slice(0, visibleCount).map((movie) => (
                        <TheatricalPoster
                          key={movie.id}
                          movie={movie}
                          hydratedPosterUrl={posterMap[movie.id]}
                          isInWatchlist={watchlistIds.includes(movie.id)}
                          onToggleWatchlist={(_e, id) => toggleWatchlist(id)}
                          onOpenDetail={() => setActiveMovie(movie)}
                        />
                      ))}
                    </div>

                    {filteredMovies.length > visibleCount && (
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-6">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((prev) => prev + 30)}
                          className="fluid-btn rounded-xl border border-red-500/40 bg-red-600/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-600/25"
                        >
                          Show 30 More ({filteredMovies.length - visibleCount} remaining)
                        </button>
                        {filteredMovies.length - visibleCount > 30 && (
                          <button
                            type="button"
                            onClick={() => setVisibleCount((prev) => prev + 100)}
                            className="fluid-pill rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-300 hover:border-emerald-500/35 hover:text-white"
                          >
                            +100 More
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* Moctale Top Comments & Cast Voices Spotlight Feed */}
              <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
                <div className="editorial-panel rounded-2xl p-6 sm:p-8">
                  <div className="border-b border-white/10 pb-4">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Cast Reflections & Top Moctale Community Notes
                    </h2>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {spotlightCastAndComments.map((movie) => {
                      const voice = movie.castVoices[0];
                      const comment = movie.moctaleComments[0];
                      return (
                        <div
                          key={movie.id}
                          className="fluid-card flex flex-col justify-between rounded-xl border border-white/10 bg-[#09090d] p-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveMovie(movie)}
                                className="text-left font-display text-base font-bold text-white transition-colors hover:text-red-400"
                              >
                                {movie.title} ({movie.year})
                              </button>
                              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-300">
                                {movie.moctaleMeter.perfection}%
                              </span>
                            </div>

                            {voice && (
                              <div className="rounded-lg border border-orange-500/15 bg-orange-500/[0.04] p-3 text-xs">
                                <p className="mb-1 flex items-center gap-1 font-semibold text-orange-300">
                                  <MessageSquareQuote className="h-3.5 w-3.5 text-red-400" />
                                  {voice.speaker} ({voice.role})
                                </p>
                                <p className="line-clamp-2 italic text-slate-200">
                                  “{voice.quote}”
                                </p>
                              </div>
                            )}

                            {comment && (
                              <div className="rounded-lg border border-emerald-500/15 bg-emerald-500/[0.04] p-3 text-xs">
                                <div className="mb-1 flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-emerald-300">
                                    Moctale • {comment.author}
                                  </span>
                                  <span className="font-mono-tech text-slate-400">▲ {comment.upvotes}</span>
                                </div>
                                <p className="line-clamp-2 text-slate-300">{comment.comment}</p>
                              </div>
                            )}
                          </div>

                          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                            <OTTJumpBar
                              movieTitle={movie.title}
                              movieYear={movie.year}
                              platforms={movie.ott.slice(0, 2)}
                              variant="compact"
                            />
                            <button
                              type="button"
                              onClick={() => setActiveMovie(movie)}
                              className="fluid-pill w-full rounded-lg bg-white/[0.06] py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-red-600/20 hover:text-red-200"
                            >
                              Full Cast & Trivia
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Editorial Navigation Launchpad */}
              <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      title: 'Flexible Picker & Blender',
                      desc: 'Choose exact runtime minutes, audience mode, and blend two films.',
                      cta: 'Open Picker',
                      tab: 'ai-tools' as ActiveTab,
                    },
                    {
                      title: 'Cinema Connection Map',
                      desc: 'Trace links between Indian stars, Kurosawa, Coppola, and universes.',
                      cta: 'Explore Map',
                      tab: 'movie-map' as ActiveTab,
                    },
                    {
                      title: 'Verified Watch Orders',
                      desc: 'Exact timelines for YRF Spy, LCU, Maddock Horror, Cop & Drishyam.',
                      cta: 'View Orders',
                      tab: 'watch-orders' as ActiveTab,
                    },
                    {
                      title: 'Compare & Film Trivia',
                      desc: 'Pit blockbusters side-by-side or test your cinema lore.',
                      cta: 'Play Trivia',
                      tab: 'quiz' as ActiveTab,
                    },
                  ].map((card) => (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => {
                        setActiveTab(card.tab);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="editorial-panel fluid-card group rounded-xl p-5 text-left"
                    >
                      <h3 className="font-display text-base font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {card.desc}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-red-400 group-hover:text-orange-300 group-hover:underline">
                        {card.cta} →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'ai-tools' && (
            <AIToolsHub
              movies={allMovies}
              posterMap={posterMap}
              initialTool={aiInitialTool}
              onSelectMovie={setActiveMovie}
              onAddLiveMovies={handleAddLiveMovies}
            />
          )}

          {activeTab === 'movie-map' && (
            <MovieMapExplorer
              movies={allMovies}
              posterMap={posterMap}
              onSelectMovie={setActiveMovie}
              onAddLiveMovies={handleAddLiveMovies}
            />
          )}

          {activeTab === 'watch-orders' && (
            <WatchOrdersView
              movies={allMovies}
              posterMap={posterMap}
              watchedIds={watchedIds}
              onToggleWatched={toggleWatched}
              onSelectMovie={setActiveMovie}
            />
          )}

          {activeTab === 'compare' && (
            <CompareView
              movies={allMovies}
              posterMap={posterMap}
              onSelectMovie={setActiveMovie}
              onAddLiveMovies={handleAddLiveMovies}
            />
          )}

          {activeTab === 'quiz' && (
            <TriviaQuizView movies={allMovies} onSelectMovie={setActiveMovie} />
          )}
          </div>
        </main>

        {/* Clean Minimal Footer */}
        <footer className="border-t border-white/10 bg-[#050507] py-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <img
                src="/bhaireco-logo.png"
                alt="BhaiReco"
                className="h-6 w-6 rounded-md border border-red-500/45 object-cover"
              />
              <span className="font-display text-sm font-bold tracking-tight text-white">
                Bhai<span className="text-red-500">Reco</span>
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {allMovies.length} Curated Indian &amp; World Films
            </span>
          </div>
        </footer>
      </div>

      {/* Overlays & Modals */}
      <MovieDetailModal
        movie={activeMovie}
        allMovies={allMovies}
        posterMap={posterMap}
        userComments={userComments}
        upvotedCommentIds={upvotedIds}
        isInWatchlist={activeMovie ? watchlistIds.includes(activeMovie.id) : false}
        onClose={() => setActiveMovie(null)}
        onSelectMovie={setActiveMovie}
        onSelectActor={(name) => setActiveActor(name)}
        onToggleWatchlist={toggleWatchlist}
        onUpvoteComment={handleUpvoteComment}
        onAddComment={handleAddComment}
      />

      <ActorDrawer
        actorName={activeActor}
        movies={allMovies}
        posterMap={posterMap}
        onClose={() => setActiveActor(null)}
        onSelectMovie={setActiveMovie}
      />

      <CommandSearchModal
        isOpen={searchOpen}
        movies={allMovies}
        onClose={() => setSearchOpen(false)}
        onSelectMovie={setActiveMovie}
        onAddLiveMovies={handleAddLiveMovies}
      />

      <WatchlistDrawer
        isOpen={watchlistOpen}
        watchlistIds={watchlistIds}
        movies={allMovies}
        posterMap={posterMap}
        onClose={() => setWatchlistOpen(false)}
        onRemove={toggleWatchlist}
        onSelectMovie={setActiveMovie}
      />

      <SettingsModal
        isOpen={settingsOpen}
        animatedBgEnabled={animatedBgEnabled}
        onToggleAnimatedBg={() => setAnimatedBgEnabled((p) => !p)}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
