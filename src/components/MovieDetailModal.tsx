import React, { useEffect, useMemo, useState } from 'react';
import { fetchActorPortrait } from '../services/posterService';
import type { MoctaleBadge, MoctaleComment, Movie } from '../types/movie';
import { OTTJumpBar } from './OTTJumpBar';
import { TheatricalPoster } from './TheatricalPoster';
import {
  Bookmark,
  Clock,
  Eye,
  EyeOff,
  Film,
  Flame,
  Heart,
  Lightbulb,
  MessageSquare,
  MessageSquareQuote,
  Music,
  Play,
  Send,
  Sparkles,
  ThumbsUp,
  User,
  X,
} from 'lucide-react';

interface MovieDetailModalProps {
  movie: Movie | null;
  allMovies: Movie[];
  posterMap: Record<string, string>;
  userComments: Record<string, MoctaleComment[]>;
  upvotedCommentIds: string[];
  isInWatchlist: boolean;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onSelectActor: (actorName: string) => void;
  onToggleWatchlist: (movieId: string) => void;
  onUpvoteComment: (commentId: string) => void;
  onAddComment: (movieId: string, author: string, verdict: MoctaleBadge, text: string) => void;
}

const VERDICT_BADGE_STYLES: Record<MoctaleBadge, string> = {
  Perfection: 'border-emerald-400/45 bg-emerald-500/20 text-emerald-300',
  'Go For It': 'border-lime-400/40 bg-lime-500/15 text-lime-300',
  Timepass: 'border-amber-400/40 bg-amber-500/20 text-amber-300',
  'Skip It': 'border-orange-400/45 bg-orange-500/20 text-orange-300',
};

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  allMovies,
  posterMap,
  userComments,
  upvotedCommentIds,
  isInWatchlist,
  onClose,
  onSelectMovie,
  onSelectActor,
  onToggleWatchlist,
  onUpvoteComment,
  onAddComment,
}) => {
  const [revealForMovieId, setRevealForMovieId] = useState<string | null>(null);
  const revealPostCredits = Boolean(movie && revealForMovieId === movie.id);
  const [actorPhotos, setActorPhotos] = useState<Record<string, string>>({});
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentVerdict, setCommentVerdict] = useState<MoctaleBadge>('Perfection');
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (!movie) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [movie, onClose]);

  useEffect(() => {
    if (!movie?.cast.length) return;
    let active = true;
    movie.cast.slice(0, 6).forEach((member) => {
      fetchActorPortrait(member.name).then((url) => {
        if (active && url) {
          setActorPhotos((prev) => ({ ...prev, [member.name]: url }));
        }
      });
    });
    return () => {
      active = false;
    };
  }, [movie]);

  const similarMovies = useMemo(() => {
    if (!movie) return [];
    return allMovies
      .filter((m) => m.id !== movie.id)
      .map((m) => {
        const sharedGenres = m.genres.filter((g) => movie.genres.includes(g)).length;
        const sharedMoods = m.moods.filter((md) => movie.moods.includes(md)).length;
        const sameInd = m.industry === movie.industry ? 1.5 : 0;
        return { m, score: sharedGenres * 2 + sharedMoods * 1.5 + sameInd };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.m);
  }, [movie, allMovies]);

  if (!movie) return null;

  const combinedComments = [
    ...(userComments[movie.id] ?? []),
    ...movie.moctaleComments,
  ];

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(
      movie.id,
      commentAuthor.trim() || 'CinephileGuest',
      commentVerdict,
      commentText.trim()
    );
    setCommentText('');
  };

  const youtubeTrailerUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${movie.title} ${movie.year} official trailer`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/88 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel relative my-4 w-full max-w-5xl overflow-hidden rounded-3xl shadow-[0_40px_120px_rgba(0,0,0,0.95)]"
      >
        {/* Ambient crimson-orange header glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-35"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(220,38,38,0.28) 0%, rgba(249,115,22,0.12) 46%, transparent 75%)',
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-black/35 px-5 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="rounded-full bg-red-600/20 px-2.5 py-0.5 font-bold text-red-300">
              {movie.language}
            </span>
            <span>•</span>
            <span className="font-mono-tech">{movie.year}</span>
            <span>•</span>
            <span>{movie.ageRating}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {Math.floor(movie.runtimeMinutes / 60)}h {movie.runtimeMinutes % 60}m
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleWatchlist(movie.id)}
              className={`fluid-pill inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                isInWatchlist
                  ? 'border-red-500/55 bg-red-600/25 text-red-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isInWatchlist ? 'fill-current' : ''}`} />
              <span>{isInWatchlist ? 'Saved in Queue' : 'Save to Queue'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-xl border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:bg-red-600/30 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative z-10 space-y-8 p-5 sm:p-8">
          {/* Header Grid: Poster + Overview + Jump to OTT */}
          <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
            <div className="mx-auto w-52 sm:w-60 md:col-span-4 md:w-full">
              <TheatricalPoster
                movie={movie}
                hydratedPosterUrl={posterMap[movie.id]}
                size="lg"
                showHoverActions={false}
              />
              <a
                href={youtubeTrailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="fluid-btn mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/45 bg-red-600/15 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-600/25"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Official Trailer on YouTube
              </a>
            </div>

            <div className="space-y-4 md:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/40 bg-orange-500/15 px-3 py-1 text-xs font-bold text-orange-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  IMDb {movie.imdbRating.toFixed(1)} / 10
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                  <Flame className="h-3.5 w-3.5" />
                  Verdict: {movie.verdict}
                </span>
                {movie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-slate-300"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <div>
                <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                  {movie.title}
                </h2>
                <p className="mt-1 text-sm font-semibold text-orange-300">
                  {movie.quickVerdictLine}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-200">{movie.synopsis}</p>

              {/* Iconic Dialogue Strip */}
              <div className="rounded-2xl border border-orange-400/25 bg-orange-500/[0.06] px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-orange-300">
                  Iconic Line
                </p>
                <p className="mt-0.5 font-cinema text-sm italic text-orange-100 sm:text-base">
                  “{movie.iconicDialogue}”
                </p>
              </div>

              {/* Crew Credits */}
              <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Film className="h-3.5 w-3.5 text-orange-400" />
                  <span className="text-slate-400">Director:</span>
                  <button
                    type="button"
                    onClick={() => onSelectActor(movie.director)}
                    className="font-semibold text-white underline decoration-white/25 underline-offset-4 hover:text-orange-300"
                  >
                    {movie.director}
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-slate-400">Music:</span>
                  <span className="font-semibold text-white">{movie.musicDirector}</span>
                </div>
              </div>

              {/* Post-Credits Tracker */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        movie.postCredits.hasMidCredits || movie.postCredits.hasPostCredits
                          ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                          : 'bg-slate-500'
                      }`}
                    />
                    <span className="text-white">
                      {movie.postCredits.hasMidCredits || movie.postCredits.hasPostCredits
                        ? 'Post / Mid-Credits Scene Alert: YES, Stay Seated!'
                        : 'Post-Credits Check: Safe to Exit'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealForMovieId((prev) => (prev === movie.id ? null : movie.id))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                  >
                    {revealPostCredits ? (
                      <>
                        <EyeOff className="h-3 w-3" /> Hide Note
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" /> Reveal Note
                      </>
                    )}
                  </button>
                </div>
                {revealPostCredits && (
                  <p className="mt-2 text-xs text-slate-300">{movie.postCredits.summary}</p>
                )}
              </div>

              {/* Jump Directly to Streaming Platform */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white">
                  <Play className="h-4 w-4 text-emerald-400" />
                  Jump Directly to Streaming Platform (No Pass Needed)
                </h3>
                <OTTJumpBar
                  movieTitle={movie.title}
                  movieYear={movie.year}
                  platforms={movie.ott}
                  variant="detailed"
                />
              </div>
            </div>
          </div>

          {/* Cast & Crew Grid */}
          {movie.cast.length > 0 && (
            <div className="border-t border-white/10 pt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Starring Cast <span className="text-xs font-normal text-slate-400">(Click any actor to explore their movies)</span>
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {movie.cast.map((member) => {
                  const photo = actorPhotos[member.name];
                  return (
                    <button
                      key={member.name}
                      type="button"
                      onClick={() => onSelectActor(member.name)}
                      className="fluid-card group flex flex-col items-center rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-center hover:border-orange-400/45 hover:bg-white/[0.07]"
                    >
                      <div className="relative mb-2.5 h-16 w-16 overflow-hidden rounded-full border border-white/20 bg-gradient-to-br from-orange-500/30 to-emerald-600/30">
                        {photo ? (
                          <img
                            src={photo}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-white/75">
                            <User className="h-7 w-7" />
                          </div>
                        )}
                      </div>
                      <p className="line-clamp-1 text-xs font-bold text-white group-hover:text-orange-300">
                        {member.name}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-emerald-300/85">
                        as {member.role}
                      </p>
                      {member.knownFor && (
                        <p className="mt-1 line-clamp-1 text-[10px] text-slate-400">
                          {member.knownFor}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Two-Column Intel: Cast Voices + Behind-the-Scenes Trivia */}
          <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:grid-cols-2">
            {/* Cast Voices */}
            <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-500/[0.07] to-transparent p-5">
              <h3 className="mb-3.5 flex items-center gap-2 font-display text-base font-bold text-amber-200">
                <MessageSquareQuote className="h-5 w-5 text-amber-400" />
                From the Cast & Creators About the Film
              </h3>
              <div className="space-y-3">
                {movie.castVoices.map((voice, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-black/35 p-4"
                  >
                    <p className="text-sm italic leading-relaxed text-slate-100">
                      “{voice.quote}”
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-amber-300">
                        — {voice.speaker} ({voice.role})
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                        {voice.context}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trivia Deck */}
            <div className="rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/[0.08] to-transparent p-5">
              <h3 className="mb-3.5 flex items-center gap-2 font-display text-base font-bold text-emerald-200">
                <Lightbulb className="h-5 w-5 text-emerald-400" />
                Behind-the-Scenes Trivia & Easter Eggs
              </h3>
              <ul className="space-y-2.5">
                {movie.trivia.map((fact, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3 rounded-2xl border border-white/10 bg-black/35 p-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/25 font-mono-tech text-[11px] font-bold text-emerald-300">
                      0{idx + 1}
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Moctale Community Meter & Top Comments */}
          <div className="rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/[0.07] via-[#070c0a] to-orange-500/[0.07] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-emerald-400" />
                  <h3 className="font-display text-lg font-bold text-white">
                    Moctale Meter & Top Community Comments
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Inspired by India’s cinephile community consensus • {movie.moctaleMeter.totalVotes} community ratings
                </p>
              </div>
            </div>

            {/* Stacked Meter Bar */}
            <div className="mt-4 space-y-2">
              <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-black/50 p-0.5">
                <div
                  style={{ width: `${movie.moctaleMeter.perfection}%` }}
                  className="rounded-l-full bg-emerald-400 transition-all duration-700"
                  title={`Perfection: ${movie.moctaleMeter.perfection}%`}
                />
                <div
                  style={{ width: `${movie.moctaleMeter.goForIt}%` }}
                  className="bg-lime-400 transition-all duration-700"
                  title={`Go For It: ${movie.moctaleMeter.goForIt}%`}
                />
                <div
                  style={{ width: `${movie.moctaleMeter.timepass}%` }}
                  className="bg-amber-400 transition-all duration-700"
                  title={`Timepass: ${movie.moctaleMeter.timepass}%`}
                />
                <div
                  style={{ width: `${movie.moctaleMeter.skipIt}%` }}
                  className="rounded-r-full bg-orange-500 transition-all duration-700"
                  title={`Skip It: ${movie.moctaleMeter.skipIt}%`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-semibold text-emerald-300">
                  ● Perfection {movie.moctaleMeter.perfection}%
                </span>
                <span className="font-semibold text-lime-300">
                  ● Go For It {movie.moctaleMeter.goForIt}%
                </span>
                <span className="font-semibold text-amber-300">
                  ● Timepass {movie.moctaleMeter.timepass}%
                </span>
                <span className="font-semibold text-orange-300">
                  ● Skip It {movie.moctaleMeter.skipIt}%
                </span>
              </div>
            </div>

            {/* Comments List */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {combinedComments.map((c) => {
                const upvoted = upvotedCommentIds.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/45 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-white">{c.author}</span>
                          <span className="ml-1.5 text-[11px] text-slate-400">{c.handle}</span>
                        </div>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            VERDICT_BADGE_STYLES[c.verdict]
                          }`}
                        >
                          {c.verdict}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                        {c.comment}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
                      <span className="rounded bg-white/5 px-2 py-0.5 text-slate-300">
                        #{c.tag}
                      </span>
                      <div className="flex items-center gap-3">
                        <span>{c.createdAt}</span>
                        <button
                          type="button"
                          onClick={() => onUpvoteComment(c.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold transition ${
                            upvoted
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'bg-white/5 text-slate-300 hover:bg-white/15'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>{c.upvotes + (upvoted ? 1 : 0)}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Add Comment Form */}
            <form
              onSubmit={handleCommentSubmit}
              className="mt-5 rounded-2xl border border-white/10 bg-black/40 p-4"
            >
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Heart className="h-3.5 w-3.5 text-orange-400" />
                Add Your Own Moctale Verdict & Comment
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                <input
                  type="text"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="Your name / handle"
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                />
                <select
                  value={commentVerdict}
                  onChange={(e) => setCommentVerdict(e.target.value as MoctaleBadge)}
                  className="rounded-xl border border-white/15 bg-[#070c0a] px-3 py-2 text-xs text-white focus:border-orange-400 focus:outline-none"
                >
                  <option value="Perfection">Verdict: Perfection</option>
                  <option value="Go For It">Verdict: Go For It</option>
                  <option value="Timepass">Verdict: Timepass</option>
                  <option value="Skip It">Verdict: Skip It</option>
                </select>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Drop your honest review or favorite scene..."
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none sm:col-span-2"
                />
              </div>
              <div className="mt-2.5 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <Send className="h-3.5 w-3.5" />
                  Post Comment
                </button>
              </div>
            </form>
          </div>

          {/* What to Watch Next */}
          {similarMovies.length > 0 && (
            <div className="border-t border-white/10 pt-6">
              <h3 className="mb-3 font-display text-lg font-bold text-white">
                If You Loved This, Watch Next
              </h3>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {similarMovies.map((sim) => (
                  <TheatricalPoster
                    key={sim.id}
                    movie={sim}
                    hydratedPosterUrl={posterMap[sim.id]}
                    size="md"
                    showDetailsBelow={true}
                    onOpenDetail={() => onSelectMovie(sim)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
