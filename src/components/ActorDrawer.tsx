import React, { useEffect, useState } from 'react';
import { fetchActorPortrait } from '../services/posterService';
import type { Movie } from '../types/movie';
import { TheatricalPoster } from './TheatricalPoster';
import { MessageSquareQuote, User, X } from 'lucide-react';

interface ActorDrawerProps {
  actorName: string | null;
  movies: Movie[];
  posterMap: Record<string, string>;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
}

export const ActorDrawer: React.FC<ActorDrawerProps> = ({
  actorName,
  movies,
  posterMap,
  onClose,
  onSelectMovie,
}) => {
  const [portraitState, setPortraitState] = useState<{ actor: string; url: string } | null>(null);
  const portrait = portraitState?.actor === actorName ? portraitState.url : null;

  useEffect(() => {
    if (!actorName) return;
    let active = true;
    fetchActorPortrait(actorName).then((url) => {
      if (active && url) setPortraitState({ actor: actorName, url });
    });
    return () => {
      active = false;
    };
  }, [actorName]);

  if (!actorName) return null;

  const appearances = movies.filter(
    (m) =>
      m.director.toLowerCase() === actorName.toLowerCase() ||
      m.cast.some((c) => c.name.toLowerCase() === actorName.toLowerCase())
  );

  const quotes = appearances.flatMap((m) =>
    m.castVoices
      .filter((v) => v.speaker.toLowerCase() === actorName.toLowerCase())
      .map((v) => ({ movieTitle: m.title, ...v }))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/85"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel flex h-full w-full max-w-lg flex-col overflow-y-auto p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-2xl border border-red-500/40 bg-gradient-to-br from-red-600/30 to-orange-600/30">
              {portrait ? (
                <img
                  src={portrait}
                  alt={actorName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/75">
                  <User className="h-9 w-9" />
                </div>
              )}
            </div>
            <div>
              <span className="rounded-full bg-red-600/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
                Artist Filmography
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white">
                {actorName}
              </h2>
              <p className="text-xs text-slate-400">
                {appearances.length} featured {appearances.length === 1 ? 'film' : 'films'} in catalog
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
            aria-label="Close actor profile"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {quotes.length > 0 && (
          <div className="mt-5 space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <MessageSquareQuote className="h-4 w-4" />
              In Their Own Words
            </h3>
            {quotes.map((q, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.06] p-3.5 text-xs italic leading-relaxed text-slate-200"
              >
                “{q.quote}”
                <p className="mt-1.5 not-italic font-semibold text-amber-300">
                  — on {q.movieTitle}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-300">
            Movies Featuring {actorName}
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            {appearances.map((m) => (
              <TheatricalPoster
                key={m.id}
                movie={m}
                hydratedPosterUrl={posterMap[m.id]}
                size="md"
                showHoverActions={true}
                showDetailsBelow={true}
                onOpenDetail={() => {
                  onClose();
                  onSelectMovie(m);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
