# Pesto & Pine

Pesto & Pine is a fictional cafe website built by Virek Studio as a public
client sample. It shows the full shape of a cafe product: a public site,
a live menu, pickup ordering, table booking, order tracking and an owner
admin, all backed by a real database.

It is not a real business. The cafe, address, reviews, customers, orders
and bookings are invented for the demo. Payments are simulated, so no
money moves and no payment provider keys are needed. A visible note on
the site says it is a concept sample by Virek Studio.

## What is included

Public pages:

- `/` home with hero, story, menu preview, guest notes and visit details
- `/menu` full menu from D1 with search, category filter, bestseller tags,
  sold-out states and add to cart
- `/order` cart with quantities, pickup details, pay at counter or a
  simulated UPI step, then a real order row in D1
- `/order/$code` order tracking timeline from D1
- `/book` table booking with date, time slots, party size, seating choice
  and a simple per-slot capacity check
- `/story`, `/gallery` and `/visit`

Admin pages behind a demo login:

- `/admin` dashboard with today's bookings, orders, revenue and popular
  items
- `/admin/orders` order pipeline: new, preparing, ready, done, cancelled
- `/admin/bookings` confirm, cancel and no-show actions
- `/admin/menu` edit prices, toggle sold out or bestseller, add and
  delete items
- `/admin/customers` customers aggregated from orders and bookings
- `/admin/settings` opening-hours label, announcement banner, open or
  closed toggle and accepting-orders toggle, reflected on the public site

Demo admin login, also shown on the login page:

- Username: `demo`
- Password: `pesto-demo`

## Stack

- TanStack Start with React, TypeScript and Tailwind CSS 4
- Cloudflare Workers with Static Assets through `@cloudflare/vite-plugin`
- Cloudflare D1 (SQLite) through Drizzle ORM (`drizzle-orm/d1`)
- Wrangler for D1 migrations, secrets and deployment
- Bun for installs and scripts

Database tables: `categories`, `menu_items`, `orders`, `order_items`,
`bookings` and `settings`. The seed data has 7 categories, 101 menu
items, site settings and a few demo orders and bookings for today.

Only `src/server/db.server.ts` imports `env` from `cloudflare:workers`.
Server functions in `src/lib/api.functions.ts` are the bridge between the
UI and the database. Multi-write operations use D1 batches, and admin
sessions are signed with WebCrypto HMAC.

## Local development

You need Bun and Node.js 24 or newer.

```sh
bun install
cp .dev.vars.example .dev.vars
bun run db:migrate:local
bun run dev
```

Then open the local URL printed by Vite. The local D1 database lives under
`.wrangler/` and is not committed. `.dev.vars` holds local secrets and is
also not committed. Change the placeholder secrets in your copy if you
share the machine or network.

Useful commands:

```sh
bun run typecheck
bun run test
bun run lint
bun run build
bun run preview
```

`bun run preview` serves the production build in the Workers runtime.
Run `bun run build` first.

## Database and seed data

Migrations live in `migrations/`:

- `0001_init.sql` creates the tables and indexes.
- `0002_seed.sql` seeds categories, all 101 menu items, settings and demo
  orders and bookings. It is written to be safe to run more than once.

Apply them locally:

```sh
bun run db:migrate:local
```

Re-run only the seed against the local database if needed:

```sh
bun run db:seed:local
```

The app also creates its tables and seeds on first read. If the database
is empty, the first public read creates the schema and inserts the menu,
settings and demo rows, so a fresh database does not render an empty
site. Migrations are still the normal path for production.

## Deploy from GitHub in the Cloudflare dashboard

1. In Cloudflare, open Workers & Pages, choose Create, then import this
   GitHub repository (`vishesh0x/cafe`).
2. Build command: `bun run build` (or `npm run build`).
3. Deploy command: `bun x wrangler deploy` (or `npx wrangler deploy`).
4. Deploy. `wrangler.jsonc` declares the `DB` D1 binding without a
   `database_id`, so Cloudflare provisions the `pesto-and-pine` D1
   database on the first deploy, and the app creates its tables and
   seeds itself on first read.
5. Optional but recommended: add Worker secrets `ADMIN_PASSWORD`,
   `SESSION_SECRET` and `DEMO_RESET_SECRET` in the dashboard. Without
   them the public demo login `demo` / `pesto-demo` works with a
   built-in session secret, which is fine for a sample but not for a
   real cafe.
6. Add the custom domain `cafe.virek.in` under the Worker's Settings,
   then Domains & Routes.

## Production setup on Cloudflare with Wrangler

These steps need the Cloudflare account that owns the `virek.in` zone.
Nothing in this repository deploys itself.

1. Sign in to Wrangler:

   ```sh
   bun x wrangler login
   ```

2. Create the D1 database:

   ```sh
   bun x wrangler d1 create pesto-and-pine
   ```

3. Copy the database ID printed by that command into `wrangler.jsonc`
   as `database_id` in the `DB` binding. Keep the binding name as `DB`
   and `database_name` as `pesto-and-pine`. Skipping steps 2 and 3 also
   works: Wrangler provisions the database on first deploy because the
   config has no `database_id`.

4. Apply migrations to the remote database. This also seeds the menu,
   settings and demo rows:

   ```sh
   bun run db:migrate:remote
   ```

5. Set production secrets. `ADMIN_USER` is already set to `demo` as a
   plain var in `wrangler.jsonc` because the demo login is public by
   design. Set the password and signing secrets as Cloudflare secrets:

   ```sh
   bun x wrangler secret put ADMIN_PASSWORD
   bun x wrangler secret put SESSION_SECRET
   bun x wrangler secret put DEMO_RESET_SECRET
   ```

   Use `pesto-demo` for `ADMIN_PASSWORD` if the public demo login should
   keep working. Use long random values for `SESSION_SECRET` and
   `DEMO_RESET_SECRET`, and keep the reset secret wherever the nightly
   cron job can read it.

6. Deploy:

   ```sh
   bun run deploy
   ```

   That runs the production build and then `wrangler deploy`.

7. Attach the custom domain. In the Cloudflare dashboard, open Workers &
   Pages, select the `pesto-and-pine` Worker, then Settings, then Domains
   & Routes, then add the custom domain `cafe.virek.in`. The `virek.in`
   zone needs to be in the same Cloudflare account. Cloudflare creates
   the DNS record and certificate for the custom domain.

8. Link the sample from `virek.in` once `cafe.virek.in` resolves and the
   demo has been checked end to end.

## Nightly demo reset

Visitors can change menu prices, place orders and make bookings, so the
demo should reset every night. The protected endpoint is:

```text
POST /api/demo/reset
x-demo-reset-secret: <DEMO_RESET_SECRET>
```

It clears orders, bookings, menu edits and settings, then reseeds the
original menu, settings and demo rows for the new day. There is also a
Reset demo data button in `/admin/settings`.

The Worker entry is TanStack Start's server entry, so this project does
not add a native Cloudflare Cron Trigger handler. Use any external cron
that can send an HTTPS POST with a header. For a 3:30 AM IST reset, run
it at 22:00 UTC:

```cron
0 22 * * * curl -fsS -X POST -H "x-demo-reset-secret: $DEMO_RESET_SECRET" https://cafe.virek.in/api/demo/reset
```

Keep the secret in the cron provider's secret store, not in a public
repository. A native Cron Trigger is possible later by wrapping the
TanStack Start server entry in a custom Worker entry with a `scheduled()`
handler, but that changes the current `main` setting in `wrangler.jsonc`
and should be tested as its own change.

## Notes for turning this into a real client site

- Replace the fictional cafe facts in `src/content/cafe.ts`, the seed menu
  in `src/content/menu-seed.ts` and `migrations/0002_seed.sql`, and the
  photos in `src/assets/`.
- Replace the public demo login with real owner credentials and remove
  the credentials from the login page.
- Replace the simulated UPI step with a real payment provider before
  taking money.
- Remove the concept-sample banner and nightly reset.
- Add real contact channels, opening hours, tax and invoice rules, and
  any delivery or loyalty features the client needs.
