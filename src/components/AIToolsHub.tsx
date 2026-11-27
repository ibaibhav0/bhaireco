import React, { useMemo, useState } from 'react';
import { MOOD_PRESETS } from '../data/movies';
import type { IndustryId, Movie } from '../types/movie';
import { MovieAutocomplete } from './MovieAutocomplete';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import {
  Award,
  Compass,
  Dices,
  Film,
  Heart,
  Layers,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
} from 'lucide-react';

interface AIToolsHubProps {
  movies: Movie[];
  posterMap: Record<string, string>;
  initialTool?: 'pick' | 'blend' | 'mood';
  onSelectMovie: (movie: Movie) => void;
  onAddLiveMovies?: (fetched: Movie[]) => void;
}

type CompanyOption = 'solo' | 'friends' | 'family' | 'date' | 'cinephile';
type MoctaleTierFilter = 'all' | 'perfection-goforit' | 'perfection-only' | 'goforit-only';
type PickerIndustry = IndustryId | 'any' | 'salman';

export const AIToolsHub: React.FC<AIToolsHubProps> = ({
  movies,
  posterMap,
  initialTool = 'pick',
  onSelectMovie,
  onAddLiveMovies,
}) => {
  const [tool, setTool] = useState<'pick' | 'blend' | 'mood'>(initialTool);

  // Flexible Min/Max Runtime in user's control
  const [minMinutes, setMinMinutes] = useState<number>(80);
  const [maxMinutes, setMaxMinutes] = useState<number>(210);
  const [company, setCompany] = useState<CompanyOption>('friends');
  const [industryPref, setIndustryPref] = useState<PickerIndustry>('any');
  const [moctaleTier, setMoctaleTier] = useState<MoctaleTierFilter>('perfection-goforit');
  const [pickedIndex, setPickedIndex] = useState<number>(0);

  // Blend State
  const [blendAId, setBlendAId] = useState<string>('bajrangi-bhaijaan');
  const [blendBId, setBlendBId] = useState<string>('shawshank-redemption');

  // Mood State
  const [selectedMoodId, setSelectedMoodId] = useState<string>('mass');

  const pickCandidates = useMemo(() => {
    const filtered = movies.filter((m) => {
      if (m.runtimeMinutes < minMinutes || m.runtimeMinutes > maxMinutes) return false;
      if (industryPref === 'salman') {
        const hasSalman = m.cast.some((c) => c.name.toLowerCase().includes('salman khan'));
        if (!hasSalman) return false;
      } else if (industryPref !== 'any' && m.industry !== industryPref) {
        return false;
      }
      if (company === 'family' && m.ageRating === 'A') return false;

      const combined = m.moctaleMeter.perfection + m.moctaleMeter.goForIt;
      if (moctaleTier === 'perfection-only' && m.moctaleMeter.perfection < 70) return false;
      if (moctaleTier === 'perfection-goforit' && combined < 78) return false;
      if (moctaleTier === 'goforit-only' && m.moctaleMeter.goForIt < 28) return false;

      return true;
    });

    const list = filtered.length > 0 ? filtered : movies;
    return [...list].sort((a, b) => {
      let scoreA = a.imdbRating + a.moctaleMeter.perfection / 45;
      let scoreB = b.imdbRating + b.moctaleMeter.perfection / 45;

      if (company === 'friends' && (a.moods.includes('mass') || a.moods.includes('comedy'))) scoreA += 2.2;
      if (company === 'friends' && (b.moods.includes('mass') || b.moods.includes('comedy'))) scoreB += 2.2;
      if (company === 'date' && (a.moods.includes('emotional') || a.moods.includes('rainy'))) scoreA += 2.2;
      if (company === 'date' && (b.moods.includes('emotional') || b.moods.includes('rainy'))) scoreB += 2.2;
      if (company === 'solo' && a.moods.includes('mind-bending')) scoreA += 2.2;
      if (company === 'solo' && b.moods.includes('mind-bending')) scoreB += 2.2;
      if (company === 'family' && (a.moods.includes('family') || a.moods.includes('feel-good'))) scoreA += 2.2;
      if (company === 'family' && (b.moods.includes('family') || b.moods.includes('feel-good'))) scoreB += 2.2;
      if (company === 'cinephile' && (a.industry === 'global' || a.moctaleMeter.perfection >= 82)) scoreA += 2.8;
      if (company === 'cinephile' && (b.industry === 'global' || b.moctaleMeter.perfection >= 82)) scoreB += 2.8;

      return scoreB - scoreA;
    });
  }, [movies, minMinutes, maxMinutes, company, industryPref, moctaleTier]);

  const pickedMovie = pickCandidates[pickedIndex % pickCandidates.length];

  const blendA = movies.find((m) => m.id === blendAId) ?? movies[0];
  const blendB = movies.find((m) => m.id === blendBId) ?? movies[1];

  const blendedResults = useMemo(() => {
    if (!blendA || !blendB) return [];
    const targetGenres = new Set([...blendA.genres, ...blendB.genres]);
    const targetMoods = new Set([...blendA.moods, ...blendB.moods]);

    return movies
      .filter((m) => m.id !== blendA.id && m.id !== blendB.id)
      .map((m) => {
        const gMatches = m.genres.filter((g) => targetGenres.has(g)).length;
        const mMatches = m.moods.filter((md) => targetMoods.has(md)).length;
        const hitsA =
          m.genres.some((g) => blendA.genres.includes(g)) ||
          m.moods.some((md) => blendA.moods.includes(md));
        const hitsB =
          m.genres.some((g) => blendB.genres.includes(g)) ||
          m.moods.some((md) => blendB.moods.includes(md));
        const bridgeBonus = hitsA && hitsB ? 4.5 : 0;
        const score = gMatches * 2.2 + mMatches * 1.8 + bridgeBonus + m.imdbRating * 0.2;
        const matchPct = Math.min(98, Math.max(71, Math.round(62 + score * 3.4)));
        return { movie: m, score, matchPct };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [movies, blendA, blendB]);

  const activeMoodPreset =
    MOOD_PRESETS.find((m) => m.id === selectedMoodId) ?? MOOD_PRESETS[0];

  const moodMovies = useMemo(() => {
    return movies
      .filter((m) => m.moods.some((md) => activeMoodPreset.matchMoods.includes(md)))
      .sort((a, b) => b.moctaleMeter.perfection - a.moctaleMeter.perfection)
      .slice(0, 8);
  }, [movies, activeMoodPreset]);

  const fmtHrs = (mins: number) => `${Math.floor(mins / 60)}h ${mins % 60}m`;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="editorial-panel rounded-2xl p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Personal Cinema Picker & Blender
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Dial in exact runtime, audience, Moctale Meter tier, Indian industries, Salman Khan hits, and World Cinema.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#09090d] p-1">
            <button
              type="button"
              onClick={() => setTool('pick')}
              className={`fluid-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tool === 'pick'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Pick For Me
            </button>
            <button
              type="button"
              onClick={() => setTool('blend')}
              className={`fluid-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tool === 'blend'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Blend Two Films
            </button>
            <button
              type="button"
              onClick={() => setTool('mood')}
              className={`fluid-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tool === 'mood'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Mood Selector
            </button>
          </div>
        </div>

        {/* PICK FOR ME */}
        {tool === 'pick' && (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              {/* Flexible Min-Max Runtime Control */}
              <div className="rounded-xl border border-white/10 bg-[#09090d] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    1. Flexible Runtime Range
                  </label>
                  <span className="font-mono-tech text-xs font-semibold text-red-400">
                    {fmtHrs(minMinutes)} – {fmtHrs(maxMinutes)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                      <span>Min: {minMinutes}m</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={240}
                      step={5}
                      value={minMinutes}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMinMinutes(Math.min(val, maxMinutes - 10));
                        setPickedIndex(0);
                      }}
                      className="w-full accent-red-500"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                      <span>Max: {maxMinutes}m</span>
                    </div>
                    <input
                      type="range"
                      min={90}
                      max={330}
                      step={5}
                      value={maxMinutes}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMaxMinutes(Math.max(val, minMinutes + 10));
                        setPickedIndex(0);
                      }}
                      className="w-full accent-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[
                    { label: '< 2h', min: 60, max: 125 },
                    { label: '2h–2.5h', min: 120, max: 155 },
                    { label: 'Epic 2.5h+', min: 155, max: 330 },
                    { label: 'Any', min: 60, max: 330 },
                  ].map((p) => {
                    const active = minMinutes === p.min && maxMinutes === p.max;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setMinMinutes(p.min);
                          setMaxMinutes(p.max);
                          setPickedIndex(0);
                        }}
                        className={`fluid-pill rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                          active
                            ? 'border-red-500 bg-red-600/20 text-red-200'
                            : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Who is Watching Options */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  2. Who is watching? (5 Modes)
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    { id: 'solo', label: 'Solo Deep Dive', icon: <User className="h-3.5 w-3.5" /> },
                    { id: 'friends', label: 'Friends Watch Party', icon: <Users className="h-3.5 w-3.5" /> },
                    { id: 'family', label: 'Family Living Room', icon: <Film className="h-3.5 w-3.5" /> },
                    { id: 'date', label: 'Date Night', icon: <Heart className="h-3.5 w-3.5" /> },
                    { id: 'cinephile', label: 'World & Cult Masterpieces', icon: <Award className="h-3.5 w-3.5" /> },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setCompany(opt.id as CompanyOption);
                        setPickedIndex(0);
                      }}
                      className={`fluid-pill flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium ${
                        company === opt.id
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
                      } ${opt.id === 'cinephile' ? 'sm:col-span-2' : ''}`}
                    >
                      <span className="text-red-400">{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Industry & World Cinema + Moctale Meter Tier */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    3. Cinema Region
                  </label>
                  <select
                    value={industryPref}
                    onChange={(e) => {
                      setIndustryPref(e.target.value as PickerIndustry);
                      setPickedIndex(0);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#09090d] px-3 py-2.5 text-xs font-medium text-white focus:border-red-500 focus:outline-none"
                  >
                    <option value="any">All Indian & World Cinema</option>
                    <option value="global">World Cinema (Global & Anime)</option>
                    <option value="salman">Salman Khan Collection</option>
                    <option value="hindi">Bollywood (Hindi)</option>
                    <option value="telugu">Tollywood (Telugu)</option>
                    <option value="tamil">Kollywood (Tamil)</option>
                    <option value="malayalam">Mollywood (Malayalam)</option>
                    <option value="kannada">Sandalwood (Kannada)</option>
                    <option value="regional">Marathi / Bengali / Punjabi</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    4. Moctale Meter Filter
                  </label>
                  <select
                    value={moctaleTier}
                    onChange={(e) => {
                      setMoctaleTier(e.target.value as MoctaleTierFilter);
                      setPickedIndex(0);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#09090d] px-3 py-2.5 text-xs font-medium text-white focus:border-red-500 focus:outline-none"
                  >
                    <option value="perfection-goforit">Perfection + Go For It (Best)</option>
                    <option value="perfection-only">Perfection Only (70%+)</option>
                    <option value="goforit-only">Go For It Crowd-Pleasers</option>
                    <option value="all">All Catalog Ratings</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPickedIndex((prev) => prev + 1)}
                className="fluid-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-500"
              >
                <Dices className="h-4 w-4" />
                Pick Next Match ({pickCandidates.length} available)
              </button>
            </div>

            {pickedMovie && (
              <div className="rounded-2xl border border-white/10 bg-[#09090d] p-5 lg:col-span-7">
                <div className="flex flex-col gap-6 sm:flex-row">
                  <div className="mx-auto w-44 shrink-0 sm:w-48">
                    <TheatricalPoster
                      movie={pickedMovie}
                      hydratedPosterUrl={posterMap[pickedMovie.id]}
                      showHoverActions={false}
                      showDetailsBelow={false}
                      onOpenDetail={() => onSelectMovie(pickedMovie)}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                          {pickedMovie.moctaleMeter.perfection}% Perfection • {pickedMovie.moctaleMeter.goForIt}% Go For It
                        </span>
                        <span className="font-mono-tech text-xs text-slate-400">
                          {fmtHrs(pickedMovie.runtimeMinutes)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-bold text-white">
                        {pickedMovie.title} ({pickedMovie.year})
                      </h3>
                      <p className="mt-1 text-xs font-medium text-red-300">
                        {pickedMovie.quickVerdictLine}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {pickedMovie.synopsis}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <OTTJumpBar
                        movieTitle={pickedMovie.title}
                        movieYear={pickedMovie.year}
                        platforms={pickedMovie.ott}
                        variant="compact"
                      />
                      <button
                        type="button"
                        onClick={() => onSelectMovie(pickedMovie)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
                      >
                        Open Full Cast, Trivia & Moctale Comments
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BLEND TWO FILMS */}
        {tool === 'blend' && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-white/10 bg-[#080a11] p-4 md:grid-cols-11">
              <div className="md:col-span-5">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Movie A (Indian or World)
                </label>
                <MovieAutocomplete
                  movies={movies}
                  selectedId={blendAId}
                  posterMap={posterMap}
                  onSelect={(chosen) => setBlendAId(chosen.id)}
                  onAddLiveMovies={onAddLiveMovies}
                  placeholder="Type Movie A..."
                />
              </div>

              <div className="flex justify-center md:col-span-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] font-display text-base font-bold text-white">
                  +
                </div>
              </div>

              <div className="md:col-span-5">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Movie B (Cross-Culture Mashup)
                </label>
                <MovieAutocomplete
                  movies={movies}
                  selectedId={blendBId}
                  posterMap={posterMap}
                  onSelect={(chosen) => setBlendBId(chosen.id)}
                  onAddLiveMovies={onAddLiveMovies}
                  placeholder="Type Movie B..."
                />
              </div>
            </div>

            <div>
              <p className="mb-3 text-xs text-slate-300">
                Bridging <strong className="text-white">{blendA?.title}</strong> and{' '}
                <strong className="text-white">{blendB?.title}</strong>:
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {blendedResults.map(({ movie, matchPct }) => (
                  <div key={movie.id} className="space-y-2">
                    <TheatricalPoster
                      movie={movie}
                      hydratedPosterUrl={posterMap[movie.id]}
                      onOpenDetail={() => onSelectMovie(movie)}
                    />
                    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-200">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-amber-400" />
                        Match
                      </span>
                      <span className="font-mono-tech">{matchPct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MOOD SELECTOR */}
        {tool === 'mood' && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MOOD_PRESETS.map((preset) => {
                const active = preset.id === selectedMoodId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedMoodId(preset.id)}
                    className={`fluid-pill rounded-xl border bg-gradient-to-br p-3.5 text-left ${
                      preset.gradient
                    } ${
                      active
                        ? 'border-red-500/75 ring-1 ring-red-500/45'
                        : 'border-white/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="font-mono-tech text-[11px] font-bold text-red-400">
                      {preset.emoji}
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-white">
                      {preset.label}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-300">{preset.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {moodMovies.map((m) => (
                <TheatricalPoster
                  key={m.id}
                  movie={m}
                  hydratedPosterUrl={posterMap[m.id]}
                  onOpenDetail={() => onSelectMovie(m)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
