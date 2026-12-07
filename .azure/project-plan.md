# NammaNest AI — Bengaluru Real Estate Guide

**Status:** Approved by user  
**Project type:** University showcase web application

## Product vision

Create a polished, trustworthy real-estate discovery experience for Bengaluru. Visitors can explore the city's neighbourhoods, browse representative property listings, compare areas against their budget and priorities, and ask an AI assistant for tailored guidance. The interface should feel professional and calm, with a strong sense of place rather than looking like a generic property portal.

## Intended users

- Students and newcomers looking for a rental
- Families and home buyers
- Investors and real-estate professionals

The experience should let people choose a goal (rent, buy, or invest) and tailor search and recommendations accordingly.

## First-release features

1. **Discovery home:** prominent Bengaluru search, goal and budget controls, featured neighbourhoods, and curated property cards.
2. **Neighbourhood guide:** detailed profiles for a representative set of Bengaluru areas across the city, such as Indiranagar, Whitefield, Koramangala, HSR Layout, Jayanagar, Hebbal, Malleshwaram, Electronic City, and Yelahanka. Profiles cover character, typical property fit, nearby transit and amenity categories, strengths, and trade-offs.
3. **Property search:** filter the curated listings by rent/buy, locality, property type, bedrooms, and budget; support sorting and empty states.
4. **Compare areas:** compare up to three neighbourhoods on user-selected priorities such as budget, commute, transit, and lifestyle.
5. **AI real-estate guide:** a conversational assistant that asks clarifying questions, searches the same neighbourhood and listing data as the UI, and explains recommendations with links to the relevant in-app profiles/listings.
6. **Saved shortlist:** save properties and neighbourhoods locally in the browser, with a clear way to remove saved items.
7. **Responsible demo data:** use curated, realistic sample listings and clearly mark them as illustrative—not live availability, verified valuations, or financial advice. Include source and “last reviewed” notes for factual city-guide content.

## Visual direction

- Clean editorial layout with generous whitespace and a restrained ivory, deep green/teal, and warm accent palette.
- Strong, readable typography; high-quality Bengaluru imagery used with appropriate licensing.
- Responsive layouts for mobile, tablet, and desktop.
- Accessible contrast, keyboard navigation, visible focus states, and clear labels.
- Keep maps optional: if included, use an open map source and disclose its attribution; otherwise use a lightweight neighbourhood locator that does not imply precise boundaries.

## Technical approach

- **Simple local project:** one Next.js application using React and TypeScript, with a small, clearly separated set of folders for pages/components, AI API route, shared types, and city data.
- **Server-side AI endpoint:** a Next.js API route calls a configurable OpenAI-compatible model provider. Provider credentials stay in a local environment file that is excluded from version control; keys are never sent to the browser.
- **Data:** checked-in, typed JSON files for neighbourhoods, landmarks/amenity categories, transit references, and illustrative listings. No Azure services, database, sign-in, paid property feed, or cloud setup are required.
- **Saved items:** browser local storage.
- **Run mode:** simple local install and development command suitable for a university demonstration.

The AI assistant requires a model provider endpoint, model name, and API key to be configured. Without those settings, the app should explain that AI chat is unavailable rather than pretend to provide a live model response; the rest of the app remains usable.

## Bengaluru data coverage

The initial city guide should aim for broad, useful coverage rather than unsupported precision:

- Profiles for roughly 25–35 well-known neighbourhoods across central, east, west, north, and south Bengaluru.
- A consistent set of profile fields: area overview, likely audience fit, housing types, indicative budget band (clearly dated and sourced or explicitly illustrative), nearby job/education hubs, transit references, amenity categories, practical pros/cons, and source notes.
- A structured catalogue of useful destinations and categories such as metro/interchange references, major employment hubs, universities, hospitals, parks, shopping, and everyday services, where facts can be verified from public sources.
- A small, varied set of clearly labelled illustrative listings to make search, filtering, comparison, and AI guidance demonstrable.
- Data stored in a few readable JSON files with shared types and source/date metadata, so a student can extend it without needing a database.

This is a researched city guide, not a promise to encode every address, business, or current property in Bengaluru. Include attribution and review dates for sourced facts; keep approximate or demo-only values visibly identified.

## Data integrity and boundaries

- Do not present generated sample listings, prices, commute times, or availability as current facts.
- Distinguish sourced city-guide facts from illustrative sample content and show source/date metadata where applicable.
- Avoid guarantees, investment recommendations, legal claims, or claims of exact locality boundaries.
- Do not scrape property portals or depend on paid/live listing APIs in the first release.

## Not included in the first release

- User accounts, payments, agent lead capture, or personal contact details
- Live property listings, bookings, price predictions, or automated valuation
- Production-grade investment, legal, or mortgage advice
- Azure/cloud resource provisioning or a production multi-tenant backend

## Acceptance criteria

- A visitor can search/filter representative sample properties, inspect locality profiles, compare areas, and save/unsave items.
- AI chat uses the configured provider through the server only, grounds responses in available app data, and links recommendations to relevant app content.
- Missing AI configuration and provider errors are communicated clearly without breaking non-AI features.
- The UI is responsive and keyboard accessible, and demo data is visibly identified as illustrative.
- Focused tests cover filtering/comparison behavior, saved-item persistence, and AI endpoint configuration/error handling.
