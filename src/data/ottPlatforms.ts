import type { OTTPlatformId } from '../types/movie';

export interface OTTPlatformMeta {
  id: OTTPlatformId;
  name: string;
  shortName: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  tagline: string;
  buildWatchUrl: (movieTitle: string, year?: number) => string;
}

export const OTT_PLATFORMS: Record<OTTPlatformId, OTTPlatformMeta> = {
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    shortName: 'NF',
    color: '#E50914',
    bgClass: 'bg-red-600/20 hover:bg-red-600/35',
    borderClass: 'border-red-500/40',
    textClass: 'text-red-300',
    tagline: '4K HDR • Multi-Audio',
    buildWatchUrl: (title) =>
      `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
  },
  prime: {
    id: 'prime',
    name: 'Prime Video',
    shortName: 'PV',
    color: '#00A8E1',
    bgClass: 'bg-sky-500/20 hover:bg-sky-500/35',
    borderClass: 'border-sky-400/40',
    textClass: 'text-sky-300',
    tagline: 'X-Ray Trivia • Ultra HD',
    buildWatchUrl: (title) =>
      `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(title)}`,
  },
  jiohotstar: {
    id: 'jiohotstar',
    name: 'JioHotstar',
    shortName: 'JH',
    color: '#2563EB',
    bgClass: 'bg-blue-600/20 hover:bg-blue-600/35',
    borderClass: 'border-blue-400/40',
    textClass: 'text-blue-200',
    tagline: 'Pan-India & Originals',
    buildWatchUrl: (title) =>
      `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(title)}`,
  },
  sonyliv: {
    id: 'sonyliv',
    name: 'SonyLIV',
    shortName: 'SL',
    color: '#A855F7',
    bgClass: 'bg-purple-600/20 hover:bg-purple-600/35',
    borderClass: 'border-purple-400/40',
    textClass: 'text-purple-200',
    tagline: 'Malayalam & Hindi Gems',
    buildWatchUrl: (title) =>
      `https://www.sonyliv.com/search?query=${encodeURIComponent(title)}`,
  },
  zee5: {
    id: 'zee5',
    name: 'ZEE5',
    shortName: 'Z5',
    color: '#C026D3',
    bgClass: 'bg-fuchsia-600/20 hover:bg-fuchsia-600/35',
    borderClass: 'border-fuchsia-400/40',
    textClass: 'text-fuchsia-200',
    tagline: '12+ Indian Languages',
    buildWatchUrl: (title) =>
      `https://www.zee5.com/search?q=${encodeURIComponent(title)}`,
  },
  aha: {
    id: 'aha',
    name: 'Aha Video',
    shortName: 'AHA',
    color: '#F97316',
    bgClass: 'bg-orange-500/20 hover:bg-orange-500/35',
    borderClass: 'border-orange-400/40',
    textClass: 'text-orange-200',
    tagline: '100% Telugu & Tamil',
    buildWatchUrl: (title) =>
      `https://www.aha.video/search?q=${encodeURIComponent(title)}`,
  },
  sunnxt: {
    id: 'sunnxt',
    name: 'Sun NXT',
    shortName: 'SUN',
    color: '#F59E0B',
    bgClass: 'bg-amber-500/20 hover:bg-amber-500/35',
    borderClass: 'border-amber-400/40',
    textClass: 'text-amber-200',
    tagline: 'South Blockbusters',
    buildWatchUrl: (title) =>
      `https://www.sunnxt.com/search?q=${encodeURIComponent(title)}`,
  },
  hoichoi: {
    id: 'hoichoi',
    name: 'Hoichoi',
    shortName: 'HC',
    color: '#EC4899',
    bgClass: 'bg-pink-500/20 hover:bg-pink-500/35',
    borderClass: 'border-pink-400/40',
    textClass: 'text-pink-200',
    tagline: 'Bengali Cinema Hub',
    buildWatchUrl: (title) =>
      `https://www.hoichoi.tv/search?q=${encodeURIComponent(title)}`,
  },
  chaupal: {
    id: 'chaupal',
    name: 'Chaupal',
    shortName: 'CH',
    color: '#10B981',
    bgClass: 'bg-emerald-500/20 hover:bg-emerald-500/35',
    borderClass: 'border-emerald-400/40',
    textClass: 'text-emerald-200',
    tagline: 'Punjabi & Regional',
    buildWatchUrl: (title) =>
      `https://chaupal.tv/search?q=${encodeURIComponent(title)}`,
  },
  appletv: {
    id: 'appletv',
    name: 'Apple TV',
    shortName: 'TV+',
    color: '#E2E8F0',
    bgClass: 'bg-slate-400/15 hover:bg-slate-400/30',
    borderClass: 'border-slate-400/35',
    textClass: 'text-slate-200',
    tagline: 'Dolby Vision Rent/Buy',
    buildWatchUrl: (title) =>
      `https://tv.apple.com/in/search?term=${encodeURIComponent(title)}`,
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube Movies',
    shortName: 'YT',
    color: '#EF4444',
    bgClass: 'bg-rose-600/20 hover:bg-rose-600/35',
    borderClass: 'border-rose-400/40',
    textClass: 'text-rose-200',
    tagline: 'Free / Official Channel',
    buildWatchUrl: (title, year) =>
      `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${title} ${year ?? ''} full movie official`
      )}`,
  },
  mubi: {
    id: 'mubi',
    name: 'MUBI',
    shortName: 'MUBI',
    color: '#6366F1',
    bgClass: 'bg-indigo-500/20 hover:bg-indigo-500/35',
    borderClass: 'border-indigo-400/40',
    textClass: 'text-indigo-200',
    tagline: 'Festival & Classic Cinema',
    buildWatchUrl: (title) =>
      `https://mubi.com/en/search/films?query=${encodeURIComponent(title)}`,
  },
};

export const INDUSTRY_META: Record<
  string,
  { label: string; region: string; gradient: string; accent: string }
> = {
  all: {
    label: 'All Cinema',
    region: 'Pan-India & Global',
    gradient: 'from-rose-500 via-fuchsia-500 to-indigo-500',
    accent: 'text-rose-300',
  },
  hindi: {
    label: 'Bollywood',
    region: 'Hindi Cinema',
    gradient: 'from-rose-500 to-amber-500',
    accent: 'text-rose-300',
  },
  telugu: {
    label: 'Tollywood',
    region: 'Telugu Cinema',
    gradient: 'from-amber-500 to-orange-600',
    accent: 'text-amber-300',
  },
  tamil: {
    label: 'Kollywood',
    region: 'Tamil Cinema',
    gradient: 'from-red-500 to-pink-600',
    accent: 'text-red-300',
  },
  malayalam: {
    label: 'Mollywood',
    region: 'Malayalam Cinema',
    gradient: 'from-emerald-400 to-cyan-500',
    accent: 'text-emerald-300',
  },
  kannada: {
    label: 'Sandalwood',
    region: 'Kannada Cinema',
    gradient: 'from-yellow-500 to-red-600',
    accent: 'text-yellow-300',
  },
  regional: {
    label: 'Regional Gems',
    region: 'Marathi • Bengali • Punjabi',
    gradient: 'from-violet-500 to-fuchsia-500',
    accent: 'text-violet-300',
  },
  global: {
    label: 'World Cinema',
    region: 'Global Classics • Hollywood • Korean • Anime',
    gradient: 'from-cyan-500 to-indigo-600',
    accent: 'text-cyan-300',
  },
};
