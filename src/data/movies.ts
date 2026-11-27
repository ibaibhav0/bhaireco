import catalogData from './catalog1000.json';
import { hydrateCatalogRows, type CompactCatalogRow } from './catalogHydrator';
import { INDIAN_MOVIES_PART_1 } from './indianMoviesPart1';
import { INDIAN_MOVIES_PART_2 } from './indianMoviesPart2';
import { INDIAN_MOVIES_PART_3 } from './indianMoviesPart3';
import { SALMAN_KHAN_MOVIES } from './salmanKhanMovies';
import { WORLD_AND_UNIVERSE_MOVIES } from './worldAndUniverseMovies';
import type { MoodPreset, Movie, WatchOrderUniverse } from '../types/movie';

const HAND_CURATED_MOVIES: Movie[] = [
  ...INDIAN_MOVIES_PART_1,
  ...INDIAN_MOVIES_PART_2,
  ...INDIAN_MOVIES_PART_3,
  ...SALMAN_KHAN_MOVIES,
  ...WORLD_AND_UNIVERSE_MOVIES,
];

const HYDRATED_CATALOG_MOVIES: Movie[] = hydrateCatalogRows(
  catalogData as CompactCatalogRow[]
);

export const ALL_CURATED_MOVIES: Movie[] = (() => {
  const seenIds = new Set<string>();
  const seenTitleYears = new Set<string>();
  const merged: Movie[] = [];

  for (const movie of [...HAND_CURATED_MOVIES, ...HYDRATED_CATALOG_MOVIES]) {
    const titleYearKey = `${movie.title.trim().toLowerCase()}::${movie.year}`;
    if (seenIds.has(movie.id) || seenTitleYears.has(titleYearKey)) {
      continue;
    }
    seenIds.add(movie.id);
    seenTitleYears.add(titleYearKey);
    merged.push(movie);
  }

  return merged;
})();

export interface UpcomingRelease {
  id: string;
  title: string;
  releaseDate: string; // ISO YYYY-MM-DD
  releaseLabel: string;
  industry: string;
  director: string;
  cast: string;
  hook: string;
  accent: string;
  wikiTitle?: string;
  posterUrl?: string;
}

export const UPCOMING_RELEASES: UpcomingRelease[] = [
  {
    id: 'maatrubhumi',
    title: 'Maatrubhumi: May War Rest in Peace',
    releaseDate: '2026-12-04T09:00:00+05:30',
    releaseLabel: 'Dec 4, 2026',
    industry: 'Bollywood • Salman Khan',
    director: 'Apoorva Lakhia',
    cast: 'Salman Khan, Chitrangada Singh, Ankur Bhatia',
    hook: 'Salman Khan portrays Colonel B. Santosh Babu in this gritty Galwan Valley war drama.',
    accent: '#ef4444',
    wikiTitle: 'Maatrubhumi:_May_War_Rest_in_Peace',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/f/f0/Maatrubhumi_film_poster.jpg',
  },
  {
    id: 'avengers-doomsday',
    title: 'Avengers: Doomsday',
    releaseDate: '2026-12-17T18:30:00+05:30',
    releaseLabel: 'Dec 17, 2026 (India)',
    industry: 'World / Marvel',
    director: 'Anthony & Joe Russo',
    cast: 'Robert Downey Jr., Pedro Pascal, Chris Evans',
    hook: 'Phase Six MCU tentpole marking Robert Downey Jr.’s return as Victor Von Doom.',
    accent: '#10b981',
    wikiTitle: 'Avengers:_Doomsday',
  },
  {
    id: 'dune-part-three',
    title: 'Dune: Part Three',
    releaseDate: '2026-12-18T09:00:00+05:30',
    releaseLabel: 'Dec 18, 2026',
    industry: 'World / Sci-Fi',
    director: 'Denis Villeneuve',
    cast: 'Timothée Chalamet, Zendaya, Florence Pugh',
    hook: 'Villeneuve’s Dune Messiah finale clashing at the global December box office.',
    accent: '#f97316',
    wikiTitle: 'Dune:_Part_Three',
  },
  {
    id: 'king-srk',
    title: 'King',
    releaseDate: '2026-12-24T09:00:00+05:30',
    releaseLabel: 'Dec 24, 2026',
    industry: 'Bollywood',
    director: 'Siddharth Anand',
    cast: 'Shah Rukh Khan, Suhana Khan, Deepika Padukone',
    hook: 'High-stakes mentor-protégée action thriller arriving for Christmas 2026.',
    accent: '#dc2626',
    wikiTitle: 'King_(2026_film)',
  },
  {
    id: 'love-and-war',
    title: 'Love & War',
    releaseDate: '2027-01-21T09:00:00+05:30',
    releaseLabel: 'Jan 21, 2027',
    industry: 'Bollywood',
    director: 'Sanjay Leela Bhansali',
    cast: 'Ranbir Kapoor, Alia Bhatt, Vicky Kaushal',
    hook: 'Bhansali’s sweeping Republic Day weekend romantic war drama.',
    accent: '#ef4444',
    wikiTitle: 'Love_&_War_(2027_film)',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNDFiOGMxYmQtYWZiNy00YjViLTg2OGMtZjhmMGUxNDNkNTE0XkEyXkFqcGc@._V1_SX380_.jpg',
  },
  {
    id: 'fauzi-prabhas',
    title: 'Fauzi',
    releaseDate: '2027-03-19T09:00:00+05:30',
    releaseLabel: 'Mar 19, 2027',
    industry: 'Tollywood / Pan-India',
    director: 'Hanu Raghavapudi',
    cast: 'Prabhas, Imanvi Esmail',
    hook: 'Period war action drama set against World War II and the Azad Hind Army.',
    accent: '#f97316',
    wikiTitle: 'Fauzi_(film)',
  },
  {
    id: 'varanasi-ssmb29',
    title: 'Varanasi (SSMB29)',
    releaseDate: '2027-04-07T09:00:00+05:30',
    releaseLabel: 'Apr 7, 2027 (Target)',
    industry: 'Tollywood / Pan-India',
    director: 'S. S. Rajamouli',
    cast: 'Mahesh Babu, Priyanka Chopra, Prithviraj Sukumaran',
    hook: 'Rajamouli & Mahesh Babu’s globe-trotting adventure epic.',
    accent: '#ea580c',
    wikiTitle: 'Varanasi_(film)',
  },
  {
    id: 'star-wars-starfighter',
    title: 'Star Wars: Starfighter',
    releaseDate: '2027-05-28T09:00:00+05:30',
    releaseLabel: 'May 28, 2027',
    industry: 'World / Sci-Fi',
    director: 'Shawn Levy',
    cast: 'Ryan Gosling',
    hook: 'Standalone galactic adventure set five years after The Rise of Skywalker.',
    accent: '#10b981',
    wikiTitle: 'Star_Wars:_Starfighter',
  },
  {
    id: 'beyond-spider-verse',
    title: 'Beyond the Spider-Verse',
    releaseDate: '2027-06-18T09:00:00+05:30',
    releaseLabel: 'Jun 18, 2027',
    industry: 'World / Animation',
    director: 'Bob Persichetti & Justin K. Thompson',
    cast: 'Shameik Moore, Hailee Steinfeld, Oscar Isaac',
    hook: 'Explosive finale to the acclaimed Miles Morales animated trilogy.',
    accent: '#ef4444',
    wikiTitle: 'Spider-Man:_Beyond_the_Spider-Verse',
  },
  {
    id: 'shrek-5',
    title: 'Shrek 5',
    releaseDate: '2027-06-30T09:00:00+05:30',
    releaseLabel: 'Jun 30, 2027',
    industry: 'World / Animation',
    director: 'Walt Dohrn',
    cast: 'Mike Myers, Eddie Murphy, Cameron Diaz, Zendaya',
    hook: 'Beloved ogre franchise returns to theaters for summer 2027.',
    accent: '#22c55e',
    wikiTitle: 'Shrek_5',
  },
  {
    id: 'spirit-prabhas',
    title: 'Spirit',
    releaseDate: '2027-10-29T09:00:00+05:30',
    releaseLabel: 'Oct 29, 2027 (Diwali)',
    industry: 'Tollywood / Pan-India',
    director: 'Sandeep Reddy Vanga',
    cast: 'Prabhas, Triptii Dimri',
    hook: 'Prabhas plays a fierce, uncompromising police officer for Diwali 2027.',
    accent: '#dc2626',
    wikiTitle: 'Spirit_(2027_film)',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNzMxMDdiYzAtNGM0Ni00ZWQxLWI0ZTUtMzdkMjBkMzExYWZmXkEyXkFqcGc@._V1_SX380_.jpg',
  },
  {
    id: 'frozen-3',
    title: 'Frozen 3',
    releaseDate: '2027-11-24T09:00:00+05:30',
    releaseLabel: 'Nov 24, 2027',
    industry: 'World / Disney',
    director: 'Jennifer Lee',
    cast: 'Idina Menzel, Kristen Bell, Josh Gad',
    hook: 'Elsa and Anna return in Disney’s next major animated chapter.',
    accent: '#10b981',
    wikiTitle: 'Frozen_III',
  },
  {
    id: 'avengers-secret-wars',
    title: 'Avengers: Secret Wars',
    releaseDate: '2027-12-17T09:00:00+05:30',
    releaseLabel: 'Dec 17, 2027',
    industry: 'World / Marvel',
    director: 'Anthony & Joe Russo',
    cast: 'Robert Downey Jr., MCU Multiverse Ensemble',
    hook: 'Multiverse Saga culmination following Avengers: Doomsday.',
    accent: '#ef4444',
    wikiTitle: 'Avengers:_Secret_Wars',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BYTQyZTQ5MWQtN2M4NC00YWQwLTg3ZTctM2JiZDE4NDBkZDJkXkEyXkFqcGc@._V1_SX380_.jpg',
  },
  {
    id: 'kalki-part-2',
    title: 'Kalki 2898 AD: Part 2',
    releaseDate: '2027-12-25T09:00:00+05:30',
    releaseLabel: 'Dec 2027 (Target)',
    industry: 'Tollywood / Sci-Fi',
    director: 'Nag Ashwin',
    cast: 'Prabhas, Amitabh Bachchan, Kamal Haasan, Sai Pallavi',
    hook: 'Ashwatthama, Karna, and Yaskin collide in the second sci-fi Mahabharata chapter.',
    accent: '#d97706',
    wikiTitle: 'Kalki_2898_AD',
  },
  {
    id: 'the-batman-2',
    title: 'The Batman: Part II',
    releaseDate: '2028-02-18T09:00:00+05:30',
    releaseLabel: 'Feb 18, 2028',
    industry: 'World / DC',
    director: 'Matt Reeves',
    cast: 'Robert Pattinson, Colin Farrell, Jeffrey Wright',
    hook: 'Matt Reeves’ grounded Gotham noir thriller continues.',
    accent: '#94a3b8',
    wikiTitle: 'The_Batman_–_Part_II',
  },
  {
    id: 'ramayana-part-2',
    title: 'Ramayana: Part 2',
    releaseDate: '2028-10-17T09:00:00+05:30',
    releaseLabel: 'Diwali 2028',
    industry: 'Bollywood / Mythological Epic',
    director: 'Nitesh Tiwari',
    cast: 'Ranbir Kapoor, Yash, Sai Pallavi',
    hook: 'Grand concluding chapter of Nitesh Tiwari’s two-part mythological epic.',
    accent: '#fb923c',
    wikiTitle: 'Ramayana_(2026_film)',
  },
];

export const WATCH_ORDER_UNIVERSES: WatchOrderUniverse[] = [
  {
    id: 'lcu',
    name: 'Lokesh Cinematic Universe (LCU)',
    subtitle: 'Kaithi (2019) -> Vikram (2022) -> Leo (2023)',
    badge: 'Tamil Action Universe',
    accent: '#f59e0b',
    description:
      'Official narrative viewing order of Lokesh Kanagaraj’s drug-cartel universe connecting Dilli, Agent Vikram, Rolex, and Leo Das.',
    totalHours: '8h 04m',
    movieIds: ['kaithi', 'vikram', 'leo'],
  },
  {
    id: 'maddock-hcu',
    name: 'Maddock Horror Comedy Universe (MHCU)',
    subtitle: 'Stree (2018) -> Bhediya (2022) -> Munjya (2024) -> Stree 2 (2024) -> Thamma (2025)',
    badge: 'Folklore Comedy Universe',
    accent: '#e11d48',
    description:
      'Follow the exact narrative timeline from Chanderi’s Stree to Arunachal’s werewolf, Konkan’s Munjya, Sarkata’s return, and vampire lore.',
    totalHours: '11h 36m',
    movieIds: ['stree-1', 'bhediya', 'munjya', 'stree-2', 'thamma'],
  },
  {
    id: 'yrf-spy',
    name: 'YRF Spy Universe',
    subtitle:
      'Ek Tha Tiger (2012) -> Tiger Zinda Hai (2017) -> War (2019) -> Pathaan (2023) -> Tiger 3 (2023) -> War 2 (2025) -> Alpha (2026)',
    badge: '7-Film Espionage Saga',
    accent: '#0284c7',
    description:
      'Complete chronological timeline tracking Tiger & Zoya, Major Kabir, Pathaan, and the new Alpha operatives.',
    totalHours: '17h 37m',
    movieIds: [
      'ek-tha-tiger',
      'tiger-zinda-hai',
      'war-2019',
      'pathaan',
      'tiger-3',
      'war-2',
      'alpha-2026',
    ],
  },
  {
    id: 'cop-universe',
    name: 'Rohit Shetty Cop Universe',
    subtitle: 'Singham (2011) -> Simmba (2018) -> Sooryavanshi (2021) -> Singham Again (2024)',
    badge: 'Cop Action Franchise',
    accent: '#ea580c',
    description:
      'Core theatrical sequence uniting Bajirao Singham, Sangram Bhalerao (Simmba), Veer Sooryavanshi, and Lady Singham (follows Singham Returns 2014 & Indian Police Force 2024 series).',
    totalHours: '9h 49m',
    movieIds: ['singham', 'simmba', 'sooryavanshi', 'singham-again'],
  },
  {
    id: 'drishyam-ml',
    name: 'Drishyam Original Malayalam Trilogy',
    subtitle: 'Drishyam (2013) -> Drishyam 2 (2021) -> Drishyam 3 (2026)',
    badge: 'Original Malayalam Series',
    accent: '#0f766e',
    description:
      'Jeethu Joseph and Mohanlal’s complete original Georgekutty mystery trilogy—separate continuity from the Hindi remake branch.',
    totalHours: '7h 47m',
    movieIds: ['drishyam-malayalam', 'drishyam-2-malayalam', 'drishyam-3'],
  },
  {
    id: 'drishyam-hi',
    name: 'Drishyam Hindi Remake Continuity',
    subtitle: 'Drishyam (2015) -> Drishyam 2 (2022)',
    badge: 'Hindi Remake Series',
    accent: '#2563eb',
    description:
      'Ajay Devgn & Tabu’s Goa-set Vijay Salgaonkar branch (watch separately from Mohanlal’s Malayalam original).',
    totalHours: '5h 03m',
    movieIds: ['drishyam-hindi', 'drishyam-2-hindi'],
  },
  {
    id: 'baahubali-saga',
    name: 'Baahubali Two-Part Epic',
    subtitle: 'Baahubali: The Beginning (2015) -> Baahubali 2: The Conclusion (2017)',
    badge: 'Mahishmati Saga',
    accent: '#d97706',
    description:
      'Start with Shivudu scaling the waterfall before uncovering Amarendra Baahubali’s royal backstory and climax.',
    totalHours: '5h 26m',
    movieIds: ['baahubali-1', 'baahubali-2'],
  },
  {
    id: 'kgf-saga',
    name: 'K.G.F Duology',
    subtitle: 'K.G.F: Chapter 1 (2018) -> K.G.F: Chapter 2 (2022)',
    badge: 'Prashanth Neel Saga',
    accent: '#ca8a04',
    description:
      'Witness Rocky Bhai’s ascent from Bombay orphan to Kolar Gold Fields emperor across Chapters 1 and 2.',
    totalHours: '5h 24m',
    movieIds: ['kgf-1', 'kgf-2'],
  },
  {
    id: 'kantara-saga',
    name: 'Kantara Sacred Folklore Chronological Order',
    subtitle: 'Kantara: Chapter 1 (2025 Origin) -> Kantara (2022)',
    badge: 'Chronological Order',
    accent: '#b91c1c',
    description:
      'Chronologically begins centuries earlier during the Kadamba dynasty in Chapter 1 before reaching Kaadubettu Shiva in 2022.',
    totalHours: '5h 04m',
    movieIds: ['kantara-chapter-1', 'kantara'],
  },
];

export const MOOD_PRESETS: MoodPreset[] = [
  {
    id: 'mass',
    label: 'High-Energy & Mass',
    emoji: '01',
    subtitle: 'Theater elevation, thunderous scores, and big-screen scale',
    gradient: 'from-orange-900/40 to-emerald-950/30',
    matchMoods: ['mass', 'adrenaline'],
  },
  {
    id: 'mind-bending',
    label: 'Mind-Bending Thrillers',
    emoji: '02',
    subtitle: 'Non-linear screenplays and late-twist puzzles',
    gradient: 'from-emerald-900/40 to-stone-900/40',
    matchMoods: ['mind-bending', 'dark'],
  },
  {
    id: 'burnt-out',
    label: 'Comfort & Reset',
    emoji: '03',
    subtitle: 'Warm human stories to unwind after a long week',
    gradient: 'from-emerald-900/35 to-amber-950/30',
    matchMoods: ['burnt-out', 'feel-good'],
  },
  {
    id: 'heartbroken',
    label: 'Deep Emotion & Longing',
    emoji: '04',
    subtitle: 'Poetic heartbreak, memory, and soulful soundtracks',
    gradient: 'from-orange-950/45 to-stone-900/40',
    matchMoods: ['heartbroken', 'emotional'],
  },
  {
    id: 'comedy',
    label: 'Pure Comedy',
    emoji: '05',
    subtitle: 'Cult slapstick, buddy banter, and zero-stress laughs',
    gradient: 'from-amber-900/35 to-emerald-950/30',
    matchMoods: ['comedy', 'feel-good'],
  },
  {
    id: 'rainy',
    label: 'Late-Night Atmosphere',
    emoji: '06',
    subtitle: 'Rain-soaked noir, slow burns, and unforgettable frames',
    gradient: 'from-emerald-950/45 to-orange-950/30',
    matchMoods: ['rainy', 'dark'],
  },
  {
    id: 'family',
    label: 'Family Living Room',
    emoji: '07',
    subtitle: 'Clean, acclaimed crowd-pleasers across generations',
    gradient: 'from-slate-800/60 to-emerald-950/30',
    matchMoods: ['family', 'feel-good'],
  },
  {
    id: 'nostalgic',
    label: 'Timeless Classics',
    emoji: '08',
    subtitle: 'Iconic milestones from 1954 to the golden 2000s',
    gradient: 'from-amber-950/50 to-stone-900/50',
    matchMoods: ['nostalgic', 'emotional'],
  },
];

export { CINEPHILE_QUIZ } from './quizQuestions';

export interface MovieNodeConnection {
  sourceId: string;
  targetId: string;
  reason: string;
}

export const MOVIE_MAP_CONNECTIONS: MovieNodeConnection[] = [
  { sourceId: 'ek-tha-tiger', targetId: 'tiger-zinda-hai', reason: 'YRF Spy Universe Ch. 1 -> Ch. 2' },
  { sourceId: 'tiger-zinda-hai', targetId: 'war-2019', reason: 'YRF Spy Universe Ch. 2 -> Ch. 3' },
  { sourceId: 'war-2019', targetId: 'pathaan', reason: 'YRF Spy Universe Ch. 3 -> Ch. 4' },
  { sourceId: 'pathaan', targetId: 'tiger-3', reason: 'Salman & SRK Spy Crossover' },
  { sourceId: 'tiger-3', targetId: 'war-2', reason: 'Hrithik Roshan Post-Credits Bridge' },
  { sourceId: 'war-2', targetId: 'alpha-2026', reason: 'YRF Spy Universe Expansion' },
  { sourceId: 'bajrangi-bhaijaan', targetId: 'sultan', reason: 'Peak Salman Khan Drama Era' },
  { sourceId: 'bajrangi-bhaijaan', targetId: 'baahubali-1', reason: 'Both Written by V. Vijayendra Prasad' },
  { sourceId: 'andaz-apna-apna', targetId: '3-idiots', reason: 'Aamir Khan Cult Comedy Lineage' },
  { sourceId: 'andaz-apna-apna', targetId: 'mujhse-shaadi-karogi', reason: 'Salman Khan Slapstick Classics' },
  { sourceId: 'dabangg', targetId: 'singham', reason: 'Golden Era Bollywood Cop Icons' },
  { sourceId: 'singham', targetId: 'simmba', reason: 'Rohit Shetty Cop Universe' },
  { sourceId: 'simmba', targetId: 'sooryavanshi', reason: 'Rohit Shetty Cop Universe' },
  { sourceId: 'sooryavanshi', targetId: 'singham-again', reason: 'Cop Universe Ensemble + Chulbul Cameo' },
  { sourceId: 'stree-1', targetId: 'bhediya', reason: 'Maddock Horror-Comedy Universe' },
  { sourceId: 'bhediya', targetId: 'munjya', reason: 'MHCU Crossover Link' },
  { sourceId: 'munjya', targetId: 'stree-2', reason: 'MHCU Folklore Continuation' },
  { sourceId: 'stree-2', targetId: 'thamma', reason: 'MHCU Vampire Expansion' },
  { sourceId: 'kaithi', targetId: 'vikram', reason: 'Lokesh Cinematic Universe (LCU)' },
  { sourceId: 'vikram', targetId: 'leo', reason: 'LCU Ch. 2 -> Ch. 3' },
  { sourceId: 'vikram', targetId: 'coolie', reason: 'Lokesh Kanagaraj + Anirudh' },
  { sourceId: 'vikram', targetId: 'maharaja', reason: 'Vijay Sethupathi Powerhouse' },
  { sourceId: 'maharaja', targetId: 'oldboy', reason: 'Shattering Non-Linear Revenge Twists' },
  { sourceId: 'oldboy', targetId: 'memories-of-murder', reason: 'Peak South Korean Thrillers' },
  { sourceId: 'memories-of-murder', targetId: 'parasite', reason: 'Bong Joon-ho + Song Kang-ho' },
  { sourceId: 'the-godfather', targetId: 'nayakan', reason: 'Coppola’s Influence on Mani Ratnam' },
  { sourceId: 'the-godfather', targetId: 'goodfellas', reason: 'Greatest Crime Classics' },
  { sourceId: 'goodfellas', targetId: 'gangs-of-wasseypur', reason: 'Kinetic Multi-Generational Crime Epics' },
  { sourceId: 'the-dark-knight', targetId: 'inception', reason: 'Christopher Nolan + Hans Zimmer' },
  { sourceId: 'inception', targetId: 'oppenheimer', reason: 'Nolan + Cillian Murphy' },
  { sourceId: 'shawshank-redemption', targetId: 'forrest-gump', reason: '1994 World Cinema Legends' },
  { sourceId: 'seven-samurai', targetId: 'sholay', reason: 'Kurosawa Inspired Sholay’s Blueprint' },
  { sourceId: 'spirited-away', targetId: 'your-name', reason: 'Beloved Japanese Animation Classics' },
  { sourceId: 'cinema-paradiso', targetId: 'pather-panchali', reason: 'Timeless World Cinema Poetry' },
  { sourceId: 'in-the-mood-for-love', targetId: 'sita-ramam', reason: 'Poetic Longing & Unspoken Romance' },
  { sourceId: 'city-of-god', targetId: 'vada-chennai', reason: 'Raw Neighbourhood Crime Storytelling' },
  { sourceId: 'drishyam-malayalam', targetId: 'drishyam-2-malayalam', reason: 'Original Malayalam Trilogy' },
  { sourceId: 'drishyam-2-malayalam', targetId: 'drishyam-3', reason: 'Georgekutty Finale' },
  { sourceId: 'drishyam-hindi', targetId: 'drishyam-2-hindi', reason: 'Hindi Remake Continuity' },
  { sourceId: 'kantara', targetId: 'kantara-chapter-1', reason: 'Rishab Shetty Daiva Folklore' },
  { sourceId: 'kgf-1', targetId: 'kgf-2', reason: 'Prashanth Neel’s Rocky Bhai Duology' },
  { sourceId: 'baahubali-1', targetId: 'baahubali-2', reason: 'S. S. Rajamouli Mahishmati Saga' },
  { sourceId: 'baahubali-2', targetId: 'rrr', reason: 'Rajamouli + Keeravani Spectacle' },
];
