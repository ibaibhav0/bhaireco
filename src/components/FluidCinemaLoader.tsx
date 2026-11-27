import React, { useEffect, useState } from 'react';

interface FluidCinemaLoaderProps {
  totalMovies: number;
  onComplete?: () => void;
}

const PHASES = [
  'Initializing catalog index',
  'Fetching multi-source posters',
  'Ready',
];

export const FluidCinemaLoader: React.FC<FluidCinemaLoaderProps> = ({
  totalMovies,
  onComplete,
}) => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const doneTimer = window.setTimeout(() => {
        setUnmounted(true);
        onComplete?.();
      }, 120);
      return () => window.clearTimeout(doneTimer);
    }

    const p1 = window.setTimeout(() => setPhaseIdx(1), 360);
    const p2 = window.setTimeout(() => setPhaseIdx(2), 780);
    const exitTimer = window.setTimeout(() => setExiting(true), 1080);
    const unmountTimer = window.setTimeout(() => {
      setUnmounted(true);
      onComplete?.();
    }, 1520);

    return () => {
      window.clearTimeout(p1);
      window.clearTimeout(p2);
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [onComplete]);

  const dismissNow = () => {
    setExiting(true);
    window.setTimeout(() => {
      setUnmounted(true);
      onComplete?.();
    }, 240);
  };

  if (unmounted) return null;

  return (
    <div
      role="status"
      aria-label="Loading BhaiReco"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#060608] px-6 select-none transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting
          ? 'pointer-events-none -translate-y-3 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Subtle Crimson, Ember Orange & Forest Emerald Radial Depth */}
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(220,38,38,0.28) 0%, rgba(220,38,38,0.08) 42%, transparent 72%)',
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 h-[520px] w-[520px] rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.20) 0%, rgba(249,115,22,0.08) 44%, transparent 72%)',
        }}
      />

      <button
        type="button"
        onClick={dismissNow}
        className="absolute right-5 top-5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-400 transition hover:border-red-500/40 hover:text-white"
      >
        Skip →
      </button>

      {/* Precision Aperture Emblem */}
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <div className="fluid-loader-blob absolute inset-5 bg-gradient-to-tr from-red-600/30 via-orange-500/18 to-emerald-500/22" />

          <svg
            viewBox="0 0 160 160"
            className="fluid-spin-slow pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="bhaiApertureRedOrange" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="60%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="url(#bhaiApertureRedOrange)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="145 310"
            />
            <circle cx="80" cy="8" r="3.5" fill="#ef4444" />
          </svg>

          <svg
            viewBox="0 0 160 160"
            className="fluid-spin-reverse pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle
              cx="80"
              cy="80"
              r="58"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="92 275"
              strokeOpacity="0.65"
            />
            <circle cx="80" cy="138" r="3" fill="#10b981" />
          </svg>

          <div className="relative z-10 h-20 w-20 overflow-hidden rounded-xl border border-red-500/50 bg-[#0a0a0d]">
            <img
              src="/bhaireco-logo.png"
              alt="BhaiReco"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-4 text-center">
          <div className="font-display text-3xl font-bold tracking-tight text-white">
            Bhai<span className="text-red-500">Reco</span>
          </div>
          <p className="mt-1 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-slate-400">
            Cinema Archive • {totalMovies.toLocaleString()} Titles
          </p>
        </div>

        {/* Hairline Progress Meter */}
        <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-white/10">
          <div className="fluid-loader-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-emerald-500" />
        </div>

        <p className="mt-2.5 flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
          <span>{PHASES[phaseIdx]}</span>
        </p>
      </div>
    </div>
  );
};
