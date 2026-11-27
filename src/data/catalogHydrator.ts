import type { IndustryId, MoctaleBadge, Movie, OTTAvailability } from '../types/movie.js';

export interface CompactCatalogRow {
  id: string;
  t: string;
  y: number;
  i: IndustryId;
  l: string;
  g: string[];
  d: string;
  c: string[];
  s: string;
  p: string;
  w: string;
  r: number;
  pf: number;
  gf: number;
  tp: number;
  sk: number;
  sl: number;
}

const PALETTES: [string, string, string][] = [
  ['#f97316', '#10b981', '#fbbf24'],
  ['#10b981', '#0f172a', '#fb923c'],
  ['#059669', '#0f172a', '#f59e0b'],
  ['#ea580c', '#064e3b', '#f59e0b'],
  ['#22c55e', '#ea580c', '#09090b'],
  ['#d97706', '#064e3b', '#f97316'],
];

function buildOttForIndustry(industry: IndustryId, lang: string, year: number): OTTAvailability[] {
  const subs = [lang, 'English Sub'];
  if (industry === 'hindi') {
    return year >= 2015
      ? [
          { platform: 'netflix', accessType: 'Included', audioLanguages: subs },
          { platform: 'prime', accessType: 'Included', audioLanguages: subs },
          { platform: 'jiohotstar', accessType: 'Included', audioLanguages: [lang] },
        ]
      : [
          { platform: 'prime', accessType: 'Included', audioLanguages: subs },
          { platform: 'zee5', accessType: 'Included', audioLanguages: [lang] },
          { platform: 'youtube', accessType: 'Free with Ads', audioLanguages: [lang] },
        ];
  }
  if (industry === 'telugu') {
    return [
      { platform: 'prime', accessType: 'Included', audioLanguages: [lang, 'Hindi'] },
      { platform: 'aha', accessType: 'Included', audioLanguages: [lang] },
      { platform: 'netflix', accessType: 'Included', audioLanguages: subs },
    ];
  }
  if (industry === 'tamil') {
    return [
      { platform: 'netflix', accessType: 'Included', audioLanguages: subs },
      { platform: 'prime', accessType: 'Included', audioLanguages: [lang, 'Hindi'] },
      { platform: 'sunnxt', accessType: 'Included', audioLanguages: [lang] },
    ];
  }
  if (industry === 'malayalam') {
    return [
      { platform: 'jiohotstar', accessType: 'Included', audioLanguages: [lang, 'Hindi'] },
      { platform: 'sonyliv', accessType: 'Included', audioLanguages: subs },
      { platform: 'prime', accessType: 'Included', audioLanguages: [lang] },
    ];
  }
  if (industry === 'kannada') {
    return [
      { platform: 'prime', accessType: 'Included', audioLanguages: [lang, 'Hindi'] },
      { platform: 'zee5', accessType: 'Included', audioLanguages: [lang] },
    ];
  }
  if (industry === 'regional') {
    return lang.toLowerCase().includes('bengali')
      ? [
          { platform: 'hoichoi', accessType: 'Included', audioLanguages: subs },
          { platform: 'zee5', accessType: 'Included', audioLanguages: [lang] },
        ]
      : lang.toLowerCase().includes('punjabi')
        ? [
            { platform: 'chaupal', accessType: 'Included', audioLanguages: [lang] },
            { platform: 'prime', accessType: 'Included', audioLanguages: [lang] },
          ]
        : [
            { platform: 'zee5', accessType: 'Included', audioLanguages: subs },
            { platform: 'prime', accessType: 'Included', audioLanguages: subs },
          ];
  }
  return [
    { platform: 'netflix', accessType: 'Included', audioLanguages: subs },
    { platform: 'prime', accessType: 'Rent / Buy', audioLanguages: [lang, 'English'] },
    { platform: 'appletv', accessType: 'Rent / Buy', audioLanguages: [lang, 'English'] },
  ];
}

function inferMoods(genres: string[], year: number, pf: number): string[] {
  const joined = genres.join(' ').toLowerCase();
  const moods: string[] = [];
  if (joined.includes('comedy') || joined.includes('rom')) moods.push('comedy', 'feel-good');
  if (joined.includes('action') || joined.includes('thriller')) moods.push('adrenaline', 'mass');
  if (joined.includes('crime') || joined.includes('horror') || joined.includes('noir')) moods.push('dark', 'mind-bending');
  if (joined.includes('drama')) moods.push('emotional');
  if (year <= 2005) moods.push('nostalgic');
  if (pf >= 75 && !moods.includes('feel-good')) moods.push('burnt-out');
  if (moods.length === 0) moods.push('feel-good', 'family');
  return moods;
}

export function hydrateCatalogRows(rows: CompactCatalogRow[]): Movie[] {
  return rows.map((row, idx) => {
    const badge: MoctaleBadge =
      row.pf >= 72 ? 'Perfection' : row.pf + row.gf >= 75 ? 'Go For It' : 'Timepass';
    const verdict =
      row.pf >= 78
        ? 'Absolute Cinema'
        : row.pf >= 66
          ? 'Perfection'
          : row.pf >= 56
            ? 'Worth the Hype'
            : 'Go For It';
    const votesK = Math.max(4.2, Number((row.sl * 1.4).toFixed(1)));
    const moods = inferMoods(row.g, row.y, row.pf);
    const castSlice = row.c.slice(0, 5);
    const leadActor = castSlice[0] || row.d;

    return {
      id: row.id,
      title: row.t,
      year: row.y,
      industry: row.i,
      language: row.l,
      genres: row.g,
      runtimeMinutes: row.i === 'global' ? 128 + (idx % 38) : 138 + (idx % 34),
      ageRating: row.g.some((x) => /crime|horror|thriller/i.test(x)) ? 'UA 16+' : 'UA',
      imdbRating: row.r,
      verdict,
      quickVerdictLine: `${row.y} ${row.l} feature directed by ${row.d} — ${row.pf}% community Perfection.`,
      tagline: `${row.l} • ${row.y}`,
      synopsis: row.s,
      director: row.d,
      musicDirector: 'Original Film Score',
      cast: castSlice.map((name, cIdx) => ({
        name,
        role: cIdx === 0 ? 'Lead Role' : 'Principal Cast',
        knownFor: row.t,
      })),
      castVoices: [
        {
          speaker: leadActor,
          role: castSlice[0] ? 'Lead Cast' : 'Director',
          quote: `${row.t} (${row.y}) brought together ${row.d}'s vision with ${
            castSlice.length ? castSlice.slice(0, 3).join(', ') : 'an ensemble cast'
          } in ${row.l} cinema.`,
          context: `${row.y} Feature Notes`,
        },
      ],
      trivia: [
        row.s,
        `Directed by ${row.d}${castSlice.length ? ` and starring ${castSlice.join(', ')}` : ''}.`,
        `Documented across ${row.sl} Wikipedia language editions as a notable ${row.l} release of ${row.y}.`,
      ],
      iconicDialogue: row.t,
      moctaleMeter: {
        perfection: row.pf,
        goForIt: row.gf,
        timepass: row.tp,
        skipIt: row.sk,
        totalVotes: `${votesK}K`,
      },
      moctaleComments: [
        {
          id: `${row.id}-mc1`,
          author: `${row.l.replace(/\s+/g, '')}Buff`,
          handle: `@${row.id.slice(0, 10)}`,
          verdict: badge,
          comment: `${row.d}'s handling of ${row.t} holds up strongly—${
            castSlice[0] ? `${castSlice[0]} commands the screen.` : 'a solid watch.'
          }`,
          upvotes: Math.round(140 + row.sl * 14),
          tag: row.g[0] || row.l,
          createdAt: `${row.y}`,
        },
      ],
      ott: buildOttForIndustry(row.i, row.l, row.y),
      postCredits: {
        hasMidCredits: false,
        hasPostCredits: false,
        summary: 'Standard theatrical end credits.',
      },
      moods,
      palette: PALETTES[idx % PALETTES.length],
      wikiTitle: row.w,
      livePosterUrl: row.p,
    };
  });
}
