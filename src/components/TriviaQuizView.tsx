import React, { useMemo, useState } from 'react';
import { CINEPHILE_QUIZ } from '../data/movies';
import type { Movie, QuizCategory, QuizQuestion } from '../types/movie';
import {
  Award,
  CheckCircle2,
  Flame,
  HelpCircle,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';

interface TriviaQuizViewProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
}

type CategoryFilter = 'all' | QuizCategory;

const CATEGORY_LABELS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Decks' },
  { id: 'salman', label: 'Salman Khan Lore' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'south', label: 'South Indian Cinema' },
  { id: 'world', label: 'World Cinema' },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TriviaQuizView: React.FC<TriviaQuizViewProps> = ({ movies, onSelectMovie }) => {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [roundLimit, setRoundLimit] = useState<number>(10);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const deck: QuizQuestion[] = useMemo(() => {
    const pool =
      category === 'all'
        ? CINEPHILE_QUIZ
        : CINEPHILE_QUIZ.filter((q) => q.category === category);
    const ordered = shuffleSeed > 0 ? shuffleArray(pool) : pool;
    return roundLimit >= ordered.length ? ordered : ordered.slice(0, roundLimit);
  }, [category, roundLimit, shuffleSeed]);

  const current = deck[qIndex] ?? deck[0];

  const resetProgress = (nextShuffle?: boolean) => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
    if (nextShuffle) {
      setShuffleSeed((s) => s + 1);
    }
  };

  const handleChoose = (idx: number) => {
    if (selectedOpt !== null || !current) return;
    setSelectedOpt(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= deck.length) {
      setFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const linkedMovie = movies.find((m) => m.id === current?.movieId);

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="editorial-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <HelpCircle className="h-3.5 w-3.5" />
              {CINEPHILE_QUIZ.length} Verified Trivia Questions
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              BhaiReco Cinema Trivia Challenge
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-white/10 bg-[#09090d] px-3 py-2 font-mono-tech text-xs font-bold text-orange-300">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-red-400" />
                Streak: {streak}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#09090d] px-3 py-2 font-mono-tech text-xs font-bold text-emerald-300">
              Score: {score} / {deck.length}
            </div>
          </div>
        </div>

        {/* Category & Question Count Controls */}
        <div className="mt-5 flex flex-col gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_LABELS.map((cat) => {
              const count =
                cat.id === 'all'
                  ? CINEPHILE_QUIZ.length
                  : CINEPHILE_QUIZ.filter((q) => q.category === cat.id).length;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    resetProgress(false);
                  }}
                  className={`fluid-pill rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    active
                      ? 'border-red-500 bg-red-600 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-red-500/40 hover:bg-white/10'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={roundLimit}
              onChange={(e) => {
                setRoundLimit(Number(e.target.value));
                resetProgress(false);
              }}
              className="rounded-lg border border-white/15 bg-[#09090d] px-2.5 py-1.5 text-xs font-medium text-white"
            >
              <option value={10}>10 Questions</option>
              <option value={20}>20 Questions</option>
              <option value={99}>All Available</option>
            </select>

            <button
              type="button"
              onClick={() => resetProgress(true)}
              className="fluid-pill inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-red-500/40 hover:bg-white/10"
              title="Shuffle questions"
            >
              <Shuffle className="h-3.5 w-3.5 text-red-400" />
              Shuffle
            </button>
          </div>
        </div>

        {finished ? (
          <div className="space-y-4 py-10 text-center">
            <Award className="mx-auto h-14 w-14 text-orange-400" />
            <h3 className="font-display text-3xl font-bold text-white">
              You Scored {score} / {deck.length}
            </h3>
            <p className="text-sm text-slate-300">
              Best Streak: {bestStreak} in a row •{' '}
              {score / deck.length >= 0.8
                ? 'Certified Cinephile — Absolute Cinema.'
                : score / deck.length >= 0.5
                  ? 'Strong Cinema Instincts.'
                  : 'Time for a weekend binge rewatch.'}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetProgress(true)}
                className="fluid-btn inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-500"
              >
                <RotateCcw className="h-4 w-4" />
                Shuffle & Play Again
              </button>
            </div>
          </div>
        ) : current ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono-tech">
                Question {qIndex + 1} of {deck.length}
              </span>
              <span className="rounded bg-red-500/15 px-2.5 py-0.5 font-medium text-red-200">
                Film: {current.movieTitle}
              </span>
            </div>

            <h3 className="font-display text-lg font-bold text-white sm:text-xl">
              {current.question}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {current.options.map((opt, idx) => {
                const answered = selectedOpt !== null;
                const isCorrect = idx === current.correctIndex;
                const isChosen = idx === selectedOpt;

                let cls =
                  'border-white/10 bg-[#09090d] text-slate-200 hover:border-red-500/50 hover:bg-white/[0.06]';
                if (answered) {
                  if (isCorrect) {
                    cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-200';
                  } else if (isChosen) {
                    cls = 'border-red-500 bg-red-500/20 text-red-200';
                  } else {
                    cls = 'border-white/5 bg-black/30 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    className={`fluid-pill flex items-center justify-between rounded-xl border p-4 text-left text-sm font-medium ${cls}`}
                  >
                    <span>{opt}</span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {answered && isChosen && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#09090d] p-4">
                <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <strong className="text-orange-300">Trivia Intel: </strong>
                  {current.explanation}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {linkedMovie && (
                    <button
                      type="button"
                      onClick={() => onSelectMovie(linkedMovie)}
                      className="text-xs font-semibold text-red-300 underline underline-offset-4 hover:text-orange-300"
                    >
                      Open {linkedMovie.title} Page & Stream Links →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="fluid-btn ml-auto rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    {qIndex + 1 >= deck.length ? 'See Final Score' : 'Next Question →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
};
