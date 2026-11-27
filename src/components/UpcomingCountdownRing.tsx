import React, { useEffect, useState } from 'react';
import { UPCOMING_RELEASES } from '../data/movies';
import { fetchUpcomingReleases } from '../services/apiClient';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, Pause, Play } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(isoDate: string): TimeLeft {
  const diff = Math.max(0, new Date(isoDate).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function getCleanMonogram(title: string): string {
  const words = title
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (words[0] ?? 'FR').slice(0, 2).toUpperCase();
}

export const UpcomingCountdownRing: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [posterUrls, setPosterUrls] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    UPCOMING_RELEASES.forEach((u) => {
      if (u.posterUrl) initial[u.id] = u.posterUrl;
    });
    return initial;
  });
  const [, setTick] = useState(0);

  // Live 1-second countdown tick
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 60);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-advance spotlight & rotate orbital wheel smoothly
  useEffect(() => {
    if (paused) return;
    const rotator = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % UPCOMING_RELEASES.length);
      setOrbitAngle((prev) => prev - 360 / UPCOMING_RELEASES.length);
    }, 5000);
    return () => window.clearInterval(rotator);
  }, [paused]);

  // Fetch multi-provider resolved posters from /api/upcoming backend
  useEffect(() => {
    let active = true;
    fetchUpcomingReleases().then((items) => {
      if (!active || !items) return;
      const next: Record<string, string> = {};
      items.forEach((item) => {
        if (item.posterUrl) next[item.id] = item.posterUrl;
      });
      if (Object.keys(next).length > 0) {
        setPosterUrls((prev) => ({ ...prev, ...next }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const current = UPCOMING_RELEASES[activeIndex];
  const countdown = getTimeLeft(current.releaseDate);

  const selectSlot = (idx: number) => {
    const diff = idx - activeIndex;
    setActiveIndex(idx);
    setOrbitAngle((prev) => prev - diff * (360 / UPCOMING_RELEASES.length));
  };

  const radius = 126;
  const center = 160;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto mt-4 max-w-7xl px-4 sm:px-6"
    >
      <div className="editorial-panel relative overflow-hidden rounded-2xl p-4 sm:p-6">
        {/* Subtle Crimson Ambient Highlight behind wheel */}
        <div
          className="pointer-events-none -left-24 -top-24 hidden h-80 w-80 rounded-full opacity-40 lg:absolute lg:block"
          style={{
            background:
              'radial-gradient(circle, rgba(220,38,38,0.22) 0%, rgba(249,115,22,0.08) 45%, transparent 72%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Left: Rotating Circular Orbital Release Radar */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="relative h-[320px] w-[320px] shrink-0 select-none">
              <svg
                viewBox="0 0 320 320"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="1.25"
                  strokeDasharray="4 6"
                />
                <circle
                  cx={center}
                  cy={center}
                  r={80}
                  fill="none"
                  stroke={current.accent}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Rotating Orbital Track of Circular Movie Medallions */}
              <div
                className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{ transform: `rotate(${orbitAngle}deg)` }}
              >
                {UPCOMING_RELEASES.map((item, idx) => {
                  const angleDeg = (idx * 360) / UPCOMING_RELEASES.length - 90;
                  const angleRad = (angleDeg * Math.PI) / 180;
                  const x = center + radius * Math.cos(angleRad);
                  const y = center + radius * Math.sin(angleRad);
                  const isActive = idx === activeIndex;
                  const thumb = posterUrls[item.id];

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSlot(idx)}
                      title={`${item.title} — ${item.releaseLabel}`}
                      style={{
                        left: `${x}px`,
                        top: `${y}px`,
                        transform: `translate(-50%, -50%) rotate(${-orbitAngle}deg)`,
                        borderColor: isActive ? '#ef4444' : 'rgba(255,255,255,0.16)',
                      }}
                      className={`absolute flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 bg-[#0d0d11] transition-all duration-500 ${
                        isActive
                          ? 'z-20 scale-125 shadow-[0_0_20px_rgba(220,38,38,0.45)]'
                          : 'z-10 opacity-80 hover:opacity-100'
                      }`}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-mono-tech text-[9px] font-bold text-white">
                          {getCleanMonogram(item.title)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Center Live Countdown Core */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-red-500/25 bg-[#09090c]/95 px-2 text-center shadow-[0_0_28px_-10px_rgba(220,38,38,0.35)]">
                  <span className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-red-400">
                    Upcoming
                  </span>
                  <div className="mt-0.5 font-mono-tech text-2xl font-bold leading-none text-white">
                    {countdown.days}d
                  </div>
                  <div className="mt-1 font-mono-tech text-[11px] text-slate-300">
                    {String(countdown.hours).padStart(2, '0')}h :{' '}
                    {String(countdown.minutes).padStart(2, '0')}m :{' '}
                    {String(countdown.seconds).padStart(2, '0')}s
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Active Upcoming Release Details & Clean Editorial Strip */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-300">
                  <Calendar className="h-3 w-3 text-red-400" />
                  Release Radar • {current.releaseLabel}
                </span>
                <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  {current.industry}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
                  className="fluid-pill rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-red-500/40 hover:text-white"
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    selectSlot((activeIndex - 1 + UPCOMING_RELEASES.length) % UPCOMING_RELEASES.length)
                  }
                  aria-label="Previous upcoming release"
                  className="fluid-pill rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-red-500/40 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => selectSlot((activeIndex + 1) % UPCOMING_RELEASES.length)}
                  aria-label="Next upcoming release"
                  className="fluid-pill rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-red-500/40 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {current.title}
              </h2>
              <p className="mt-1 text-sm text-slate-300">{current.hook}</p>
              <p className="mt-2 text-xs text-slate-400">
                <span className="font-medium text-orange-300">Director:</span> {current.director}{' '}
                <span className="px-1.5 text-slate-600">/</span>
                <span className="font-medium text-emerald-300">Cast:</span> {current.cast}
              </p>
            </div>

            {/* Clean Tabular Digital Countdown & Trailer Link */}
            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hours', value: countdown.hours },
                { label: 'Mins', value: countdown.minutes },
                { label: 'Secs', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="min-w-[60px] rounded-lg border border-white/10 bg-[#09090c] px-3 py-2 text-center"
                >
                  <div className="font-mono-tech text-lg font-bold text-white">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {unit.label}
                  </div>
                </div>
              ))}

              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${current.title} trailer announcement`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="fluid-btn ml-auto inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                <span>Teasers &amp; Updates</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Compact Single-Row Horizontal Filmstrip Index */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-3">
              {UPCOMING_RELEASES.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSlot(idx)}
                    className={`fluid-pill shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? 'border-red-500/70 bg-red-600/20 font-semibold text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-slate-200'
                    }`}
                  >
                    <span className="mr-1.5 font-mono-tech text-[10px] text-orange-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
