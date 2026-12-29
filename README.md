# Magpie

Flashcards with spaced repetition: each card comes back just before you would forget it, and the gaps grow as you learn.

**Live:** https://magpie-gray.vercel.app

## What it does

- Decks with cards added one by one, or pasted as a list or two spreadsheet columns
- Study sessions with a card that turns over, four answers, and the whole thing on the keyboard
- A schedule for each card that grows with every right answer and starts again after a wrong one
- Share a deck by link: people look through it and take their own copy
- A demo to try without an account

## How it is built

- Vue 3.5, Vue Router, TypeScript, Vite, Tailwind CSS 4 and Reka UI
- Supabase for accounts and data. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- TanStack Query for what the server knows, Pinia for who is signed in
- English and Arabic, light and dark

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `magpie` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins** for the demo.

`pnpm check` runs the formatting, lint, type and test checks.

Typefaces: Lexend and Cairo.
