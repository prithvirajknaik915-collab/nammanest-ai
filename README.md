# NammaNest AI — Bengaluru Real Estate Guide

A small, local-first Next.js + React + TypeScript showcase for exploring Bengaluru neighbourhoods, comparing areas, and browsing clearly fictional sample homes. There is no database, sign-in, paid listing feed, Azure service, or cloud provisioning.

## Run locally

1. Install Node.js 20.9 or newer (Node 22 LTS recommended).
2. From this project folder, install dependencies and start the app:

   ```sh
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

Run focused tests and a production build:

```sh
npm test
npm run build
npm start
```

## Enable live AI chat (optional)

The local guide responds without a model key using the checked-in neighbourhood and sample-home data. To enable open-ended replies from Google's Gemini API on its free tier:

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local` and paste the key as `AI_API_KEY`.
3. Restart `npm run dev`. The example configuration uses Google's OpenAI-compatible API and the fast `gemini-3.5-flash-lite` model by default.

The free tier has usage limits that can change, and Google states that free-tier content may be used to improve its products. Avoid sending sensitive personal information. See Google's [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [OpenAI compatibility](https://ai.google.dev/gemini-api/docs/openai) documentation. The model generates conversational guidance from the checked-in Bengaluru guide; it does not provide live listings, current market data, or property verification.

`AI_BASE_URL` and `AI_MODEL` can be changed to another OpenAI-compatible provider. The API key stays server-side in `/api/chat`; `.env.local` is excluded from Git. If no key is set, the app continues using the local guide without making external API calls.

## What is included

- 31 Bengaluru neighbourhood profiles across central, east, north, northwest, south, west and southeast.
- Searchable, filterable illustrative sample listings; compare up to three areas by budget, commute, transit or lifestyle.
- A local shortlist stored in browser local storage.
- An optional AI guide grounded in the same checked-in area and listing data.
- The guide identifies itself as a college project built by Ayan and Prithvi when asked who made it, identifies Ayan as chief scientist of Surpur Research Institute and Prithvi as the chief scientist who guides Surpur's Ayan, answers “Macchiwali” when asked who Dibba is, and replies “Credit takers 😂” when asked about Adarsh or Likitha.
- Public-source links and review dates; neighbourhood descriptions are editorial orientation, budgets are illustrative and sample homes are fictional—not live availability, verified valuations, or financial advice.
- Illustrative photography is loaded from Unsplash under the Unsplash License.

## Project map

- `src/app/page.tsx` — responsive discovery experience and client-side interactions
- `src/app/globals.css` — design system and responsive styling
- `src/app/api/chat/route.ts` — server-only, configurable OpenAI-compatible chat endpoint
- `src/data/areas.json`, `listings.json`, `sources.json` — checked-in city guide and demo data
- `src/lib/` — filtering, comparison, shortlist persistence, chat input validation, and focused tests
- `.env.example` — safe AI configuration template (no credentials)
