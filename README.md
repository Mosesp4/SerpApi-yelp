# BizScout — Business Intelligence Dashboard

> One search. Three engines. A unified picture of any business.

BizScout aggregates data from **Google Local**, **Yelp**, and **Google Maps** simultaneously — powered by [SerpApi](https://serpapi.com) — and merges it into a single, clean business profile. Built with Next.js 14, TypeScript, and Tailwind CSS.

---

## Live Demo

🔗 **[bizscout.vercel.app](https://bizscout.vercel.app)**

---

## Why BizScout?

Most business research tools make you visit multiple platforms and mentally stitch the information together yourself. BizScout does that work in a single request.

| Without BizScout | With BizScout |
|---|---|
| Search Google → check rating | One search |
| Open Yelp → compare rating | Ratings from all 3 sources side by side |
| Open Google Maps → check hours | Best available hours, photos, contact info |
| Cross-reference addresses | Unified profile in seconds |
| 3 tabs, 5 minutes | 1 search, instant |

---

## Features

- **Parallel fetching** — Google Local, Yelp, and Google Maps requests fire simultaneously via `Promise.all`. Total response time equals the slowest engine, not the sum of all three.
- **Unified profile** — best available data merged intelligently across sources. If Google has the phone number and Yelp has the popular dishes, you see both.
- **Cross-source rating comparison** — animated rating bars show exactly how each platform rates the same business side by side.
- **Partial failure handling** — if one engine returns nothing, the other two still render. You always see whatever is available.
- **Secure API key** — all SerpApi calls happen server-side via a Next.js Route Handler. Your key never reaches the browser.
- **Quick-search examples** — pre-filled example queries to explore the app immediately.
- **Responsive** — works on desktop, tablet, and mobile.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom CSS variables |
| Fonts | Syne (display) · DM Mono (labels) · DM Sans (body) |
| API | SerpApi — Google Local, Yelp, Google Maps engines |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- A SerpApi account — the free tier gives you **100 searches/month**

### 1. Clone the repository

```bash
git clone https://github.com/Mosesp4/bizscout.git
cd bizscout
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure your API key

```bash
cp .env.example .env.local
```

Open `.env.local` and add your SerpApi key:

```env
SERPAPI_KEY=your_api_key_here
```

Get your free key at [serpapi.com/manage-api-key](https://serpapi.com/manage-api-key).

### 4. Start the development server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
bizscout/
├── app/
│   ├── api/
│   │   └── business/
│   │       └── route.ts          ← Core: parallel fetch + merge logic
│   ├── components/
│   │   ├── BusinessProfile.tsx   ← Unified profile renderer
│   │   ├── RatingBar.tsx         ← Animated per-source rating bars
│   │   ├── PhotoGrid.tsx         ← Photo grid with source labels
│   │   ├── SearchForm.tsx        ← Search inputs with floating labels
│   │   └── SourceBadge.tsx       ← Source coverage indicators
│   ├── globals.css               ← Custom animations, fonts, CSS variables
│   ├── layout.tsx
│   └── page.tsx                  ← Hero layout and search UI
├── types/
│   └── business.ts               ← Shared TypeScript interfaces
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## How It Works

### Architecture

```
User enters business name + location
              │
              ▼
  /api/business?name=...&location=...
  (Next.js Route Handler — server-side only)
              │
              ▼
  Promise.all([
    fetchGoogleLocal(),    ← google_local engine
    fetchYelp(),           ← yelp engine
    fetchGoogleMaps()      ← google_maps engine
  ])
              │
              ▼
      mergeProfile()
  (best available data from all sources)
              │
              ▼
    UnifiedProfile JSON
              │
              ▼
      React UI renders
```

### Merge Strategy

BizScout uses a priority-based merge to assemble the unified profile:

| Field | Source Priority |
|---|---|
| Rating | Averaged across all available sources |
| Address | Google Local → Google Maps → Yelp |
| Phone | Google Local → Google Maps → Yelp |
| Hours | Google Local → Google Maps → Yelp |
| Categories | Yelp categories preferred; falls back to Google `type` |
| Photos | Deduplicated union from all sources, labelled by origin |
| Popular dishes | Yelp only |
| Errors | Collected per-source and displayed without crashing |

---

## API Endpoint

```
GET /api/business?name={name}&location={location}
```

**Parameters:**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | The business name |
| `location` | string | Yes | City, region, or country |

**Example request:**

```bash
curl "http://localhost:3000/api/business?name=McDonald's&location=New York, USA"
```

**Response shape:**

```typescript
{
  name: string;
  location: string;
  rating: number | null;           // Average across all sources
  totalReviews: number | null;     // Sum across all sources
  address: string | null;
  phone: string | null;
  website: string | null;
  categories: string[];
  price: string | null;            // e.g. "$$" from Yelp
  hours: { day: string; hours: string }[];
  photos: { url: string; source: "google" | "yelp" | "maps" }[];
  popularDishes: string[];
  ratings: {
    google: number | null;
    yelp: number | null;
    maps: number | null;
  };
  reviewCounts: {
    google: number | null;
    yelp: number | null;
    maps: number | null;
  };
  sources: {
    google: GoogleLocalResult | null;
    yelp: YelpResult | null;
    maps: GoogleMapsResult | null;
  };
  fetchedAt: string;               // ISO timestamp
  errors: { source: string; message: string }[];
}
```

---

## SerpApi Engines Used

| Engine | SerpApi Parameter | What It Returns |
|---|---|---|
| Google Local | `engine: "google_local"` | Ratings, reviews, address, hours, phone, website, thumbnail |
| Yelp | `engine: "yelp"` | Rating, categories, price range, photos, popular dishes |
| Google Maps | `engine: "google_maps"` | Location data, photos, hours, reviews, coordinates |

---

## Deployment

### Deploy to Vercel (recommended)

```bash
npm i -g vercel
vercel
```

When prompted, add your environment variable:
- Key: `SERPAPI_KEY`
- Value: your API key

Alternatively, connect your GitHub repo directly in the Vercel dashboard and add `SERPAPI_KEY` under **Settings → Environment Variables**. Every push to `main` triggers an automatic redeploy.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SERPAPI_KEY` | Yes | Your SerpApi API key from the dashboard |

---

## Notes on Data Coverage

**Google Local and Google Maps** provide broad global coverage and work well for businesses in Nigeria, the US, UK, and most countries worldwide.

**Yelp** primarily covers the US, Canada, the UK, and Western Europe. Businesses outside these regions may return no Yelp data — this is expected behaviour and is handled gracefully via the partial data notice shown in the UI.

---

## Extending BizScout

Ideas for taking this project further:

- **Add more engines** — integrate `tripadvisor`, `foursquare`, or `google_reviews` for even richer profiles
- **Add caching** — wrap `getJson` calls with Next.js `unstable_cache` to reduce API credit usage and improve response time
- **Build a comparison mode** — search two businesses side by side in a split view
- **Build a rank tracker** — store results in Supabase over time to monitor rating changes per business
- **Add sentiment analysis** — pipe reviews into an LLM to produce a structured customer sentiment summary
- **Export to PDF** — generate a one-page business intelligence report from the unified profile

---

## Related Article

This project is a companion to the tutorial:

📄 **[How to Integrate a Search API Into Your Next.js App (Without Building a Scraper)](https://medium.com/@echelamoses/how-to-integrate-a-search-api-into-your-next-js-app-without-building-a-scraper-1ef8fbc071df)**

---

## Author

**Moses Echela** — Frontend Software Engineer

| | |
|---|---|
| Portfolio | [moses-echela.vercel.app](https://moses-echela.vercel.app) |
| Medium | [medium.com/@echelamoses](https://medium.com/@echelamoses) |
| LinkedIn | [linkedin.com/in/moses-echela-78845b260](https://www.linkedin.com/in/moses-echela-78845b260/) |
| GitHub | [github.com/Mosesp4](https://github.com/Mosesp4) |

---

## License

MIT — free to use, modify, and distribute.

---

<p align="center">
  Built with Next.js &nbsp;·&nbsp; TypeScript &nbsp;·&nbsp; SerpApi &nbsp;·&nbsp; Deployed on Vercel
</p>
