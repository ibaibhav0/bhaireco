import React from 'react';
import { OTT_PLATFORMS } from '../data/ottPlatforms';
import type { OTTAvailability } from '../types/movie';
import { ExternalLink, Play } from 'lucide-react';

interface OTTJumpBarProps {
  movieTitle: string;
  movieYear: number;
  platforms: OTTAvailability[];
  variant?: 'compact' | 'detailed';
}

export const OTTJumpBar: React.FC<OTTJumpBarProps> = ({
  movieTitle,
  movieYear,
  platforms,
  variant = 'detailed',
}) => {
  if (!platforms.length) return null;

  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {platforms.map((item) => {
          const meta = OTT_PLATFORMS[item.platform];
          const href = item.directUrl || meta.buildWatchUrl(movieTitle, movieYear);
          return (
            <a
              key={`${item.platform}-${item.accessType}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all hover:scale-[1.03] ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Jump to {meta.name}</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {platforms.map((item) => {
        const meta = OTT_PLATFORMS[item.platform];
        const href = item.directUrl || meta.buildWatchUrl(movieTitle, movieYear);
        return (
          <a
            key={`${item.platform}-${item.accessType}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center justify-between rounded-2xl border p-3.5 transition-all hover:-translate-y-0.5 ${meta.bgClass} ${meta.borderClass}`}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono-tech text-xs font-bold text-white shadow-lg"
                style={{ backgroundColor: meta.color }}
              >
                {meta.shortName}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-white">
                    {meta.name}
                  </span>
                  <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {item.accessType}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-300/85">
                  Audio: {item.audioLanguages.slice(0, 3).join(', ')}
                  {item.audioLanguages.length > 3 ? ` +${item.audioLanguages.length - 3}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-white/20">
              <span>Jump</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </a>
        );
      })}
    </div>
  );
};
