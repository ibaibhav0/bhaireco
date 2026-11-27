export type IndustryId =
  | 'hindi'
  | 'telugu'
  | 'tamil'
  | 'malayalam'
  | 'kannada'
  | 'regional'
  | 'global';

export type VerdictLabel =
  | 'Absolute Cinema'
  | 'Perfection'
  | 'Worth the Hype'
  | 'Go For It'
  | 'Mass Entertainer'
  | 'Hidden Gem';

export type MoctaleBadge = 'Perfection' | 'Go For It' | 'Timepass' | 'Skip It';

export type OTTPlatformId =
  | 'netflix'
  | 'prime'
  | 'jiohotstar'
  | 'sonyliv'
  | 'zee5'
  | 'aha'
  | 'sunnxt'
  | 'hoichoi'
  | 'chaupal'
  | 'appletv'
  | 'youtube'
  | 'mubi';

export interface OTTAvailability {
  platform: OTTPlatformId;
  accessType: 'Included' | 'Free with Ads' | 'Rent / Buy';
  audioLanguages: string[];
  /** Optional direct URL override; otherwise auto-built to jump directly to the movie search/watch page */
  directUrl?: string;
}

export interface CastMember {
  name: string;
  role: string;
  isDirector?: boolean;
  knownFor?: string;
}

export interface CastVoice {
  speaker: string;
  role: string;
  quote: string;
  context: string;
}

export interface MoctaleComment {
  id: string;
  author: string;
  handle: string;
  verdict: MoctaleBadge;
  comment: string;
  upvotes: number;
  tag: string;
  createdAt: string;
}

export interface MoctaleMeter {
  perfection: number;
  goForIt: number;
  timepass: number;
  skipIt: number;
  totalVotes: string;
}

export interface PostCreditsInfo {
  hasMidCredits: boolean;
  hasPostCredits: boolean;
  summary: string;
}

export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  industry: IndustryId;
  language: string;
  genres: string[];
  runtimeMinutes: number;
  ageRating: string;
  imdbRating: number;
  verdict: VerdictLabel;
  quickVerdictLine: string;
  tagline: string;
  synopsis: string;
  director: string;
  musicDirector: string;
  cast: CastMember[];
  castVoices: CastVoice[];
  trivia: string[];
  iconicDialogue: string;
  moctaleMeter: MoctaleMeter;
  moctaleComments: MoctaleComment[];
  ott: OTTAvailability[];
  postCredits: PostCreditsInfo;
  moods: string[];
  universeId?: string;
  watchOrderIndex?: number;
  /** Visual gradient & accent colors for bespoke theatrical artwork + ambient glow */
  palette: [string, string, string];
  /** Optional curated Wikipedia title for accurate live poster hydration */
  wikiTitle?: string;
  /** Optional curated iTunes search term */
  itunesQuery?: string;
  /** Optional remote poster URL if fetched live from TMDB/Open API */
  livePosterUrl?: string;
  liveBackdropUrl?: string;
  isLiveFetched?: boolean;
}

export interface WatchOrderUniverse {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  accent: string;
  description: string;
  totalHours: string;
  movieIds: string[];
}

export interface MoodPreset {
  id: string;
  label: string;
  emoji: string;
  subtitle: string;
  gradient: string;
  matchMoods: string[];
}

export type QuizCategory = 'salman' | 'bollywood' | 'south' | 'world';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  movieId: string;
  movieTitle: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
