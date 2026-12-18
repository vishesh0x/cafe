# Pesto & Pine sample

A fictional cafe sample built by Virek Studio to show clients a complete
cafe website with ordering, table booking and an owner admin. It is not a
real business. Orders and bookings are simulated and reset nightly.

## Stack

- TanStack Start (React, TypeScript, Tailwind CSS 4) on Cloudflare Workers
  with Static Assets, via `@cloudflare/vite-plugin`.
- Cloudflare D1 (SQLite) with Drizzle ORM (`drizzle-orm/d1`).
- `wrangler.jsonc` holds the Worker config and the `DB` D1 binding.
- Migrations live in `migrations/` and are applied with Wrangler.

## Project rules

- Only `src/server/db.server.ts` imports `env` from `cloudflare:workers`.
  Never import it, or any `*.server.ts` module, from client code. Server
  functions in `src/lib/api.functions.ts` are the only bridge.
- D1 has no interactive transactions here. Use `db.batch()` for multi-write
  operations.
- No Node-only APIs in server code. Sessions use WebCrypto HMAC
  (`src/lib/session.ts`).
- Cafe facts and copy live in `src/content/cafe.ts`. The seed menu lives in
  `src/content/menu-seed.ts` and is mirrored by `migrations/0002_seed.sql`.
  Keep the two in sync when editing seed data.
- Colors come only from the tokens in `src/styles.css`: dark surfaces use
  `primary` (text `primary-foreground`, quiet text `primary-muted`), and
  `accent` is the single accent color.
- Fonts are self-hosted through `@fontsource-variable/*` imports in
  `src/styles.css`; headlines use the `display` utility.
- Shape rule: buttons are pills (`button*` classes in
  `src/components/site/Brand.tsx`), photos and panels `rounded-2xl`, form
  fields `rounded-xl`.
- The logo mark is the roof, arched doorway and hanging lamp in
  `Brand.tsx` (`LogoMark`) and `public/favicon.svg`. Keep them identical.
  No leaf in the mark.
- Time-dependent UI (open badge, Indore clock) renders only after mount.
  Why: avoids server and client hydration mismatch.
- No em dashes in user-facing copy.
- Secrets go in `.dev.vars` locally (see `.dev.vars.example`) and in
  Cloudflare secrets in production. Never commit `.dev.vars`.
