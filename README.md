# BhaiReco

Cinema discovery, Moctale consensus scoring, release radar, watch-order timelines, and multi-provider poster resolution across **1,460+ Indian and World Cinema titles**.

- **Production:** https://bhaireco.vercel.app
- **Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Vercel Functions (Node.js 26 Fluid Compute)

## Architecture Overview

```
bhaireco/
├── api/                         # Vercel Serverless Functions (Node.js Fluid Compute)
│   ├── _lib/
│   │   ├── catalogIndex.ts      # In-memory inverted search index & facet engine
│   │   ├── http.ts              # Structured API envelope, SHA-256 weak ETag, 304 support
│   │   ├── lruCache.ts          # Bounded TTL LRU cache + InFlightCoalescer
│   │   └── posterResolver.ts    # Multi-provider poster cascade (TMDB -> Wiki -> Index -> iTunes)
│   ├── health.ts                # GET /api/health
│   ├── movies.ts                # GET /api/movies (paginated search, industry/tier/OTT filters)
│   ├── poster.ts                # GET & POST /api/poster (single & batched resolution)
│   └── upcoming.ts              # GET /api/upcoming (enriched upcoming releases schedule)
├── src/
│   ├── components/              # UI modules (Countdown Ring, Picker & Blend, Cinema Map, Quiz)
│   ├── data/                    # Hydrated 1,463-film vault, watch orders, trivia deck
│   └── services/                # Typed /api client + browser cache layer
├── tests/                       # Node.js built-in test suite
└── vite.config.ts               # Mirrors /api/* serverless handlers into Vite dev server
```

## API Endpoints

| Method | Endpoint | Purpose | Cache Strategy |
|---|---|---|---|
| `GET` | `/api/health` | Catalog metrics, poster cache stats & runtime info | `no-store` |
| `GET` | `/api/movies` | Query/paginate films (`q`, `industry`, `tier`, `ott`, `sort`, `page`, `limit`, `id`) | `ETag` + `s-maxage=1800` |
| `GET` | `/api/poster` | Multi-source poster resolver (`title`, `year`, `wikiTitle`, `cast`) | `s-maxage=86400` |
| `POST` | `/api/poster` | Concurrency-bounded batch poster hydration (up to 24 items) | `s-maxage=43200` |
| `GET` | `/api/upcoming` | Upcoming theatrical calendar with live resolved posters | `s-maxage=21600` |

## Development & Verification

```bash
npm install
npm run dev        # Frontend + local /api/* serverless middleware on http://localhost:5173
npm test           # Run backend cache, coalescer, search index, and HTTP contract tests
npm run lint       # Run oxlint across TypeScript/TSX modules
npm run build      # Strict TypeScript build (src + api + vite) and production bundle
```

### Optional Environment Variables

- `TMDB_API_KEY` (server) or `VITE_TMDB_KEY` — Enables TMDB v3 high-resolution poster lookup ahead of Wikipedia, Cinema Index, and iTunes fallbacks.
