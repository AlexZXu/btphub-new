# BTPHub — Next.js

Full rebuild of the original BTPHub (Vue 3 + ASP.NET + SQL Server) as a single
Next.js app: React Server Components for the frontend, Next.js route handlers
as the middleware/API layer, and MongoDB (Mongoose) as the backend store.

## Run it

```bash
npm install
npm run dev
```

With no `MONGODB_URI` set, the app starts an embedded MongoDB (data stays in
`.mongo-data/`) and fills it with sample data the first time.

Settings go in `.env.local`. Copy `.env.example`, which explains each one:

| Variable | Needed | What it's for |
|---|---|---|
| `JWT_SECRET` | in production | Signs login cookies. The server won't start in production without it. |
| `MONGODB_URI` | in production | Atlas or any MongoDB. If it doesn't name a database, `btphub` is used. |
| `APP_URL` | in production | The site's address, for links in emails. |
| `RESEND_API_KEY`, `EMAIL_FROM` | for real emails | Without both, emails are printed to the console in development and not sent in production. |
| `ALLOW_DEMO_LOGINS` | no | Set to `true` to let sample accounts log in on a production server. |

### Scripts

| Command | What it does |
|---|---|
| `npm run db:reset` | Empties the embedded database and fills it with fresh dates. Refuses to run when `MONGODB_URI` is set. |
| `npm run db:fill` | Adds sample data to the database in `MONGODB_URI`. Fills blanks if only sample members are in it, and does nothing if there is a real one. |
| `npm run admin:create` | Asks for an email and password and creates an admin in `MONGODB_URI`. |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests: hours, booking rules, production settings, sample data |
| `npm run test:e2e` | API and browser tests, about 30 seconds. Starts its own database and server, so it can run next to `npm run dev`. Needs Google Chrome. |

Sample dates are relative to the day they were made, so they go stale after a
few weeks. The neighborhoods and states come from the old qa.btphub.com
(`src/lib/seed-data/`). The people, bookings and reviews are made up.

### Demo accounts (password `Neighbor1!`)

| Role | Email |
|---|---|
| Customer (family) | `alex.xu@email.com` |
| Provider (sitter) | `jake.thompson@email.com` |
| Admin | `admin@btphub.com` |

## What's where

- `src/app/` — pages: public site (`/`, `/login`, `/signup`, `/neighborhoods`,
  `/contact`, `/request-neighborhood`, …), customer app (`/home/customer/*`),
  provider app (`/home/provider/*`), admin (`/admin/*`), and the API under
  `src/app/api/*`.
- `src/models/` — Mongoose schemas.
- `src/components/PortalShell.tsx` — the menu around every family and sitter page:
  a sidebar on wide screens, a top bar and bottom tabs on phones. `PortalPage.tsx`
  is the title, main column and optional right rail inside it. Styles are in
  `src/app/portal.css`.
- `src/lib/api.ts` — `route()` and `memberRoute()`, which every API route uses
  for login, role, input checks (`schemas.ts`), attempt limits and errors.
- `src/lib/client-api.ts` — `api()`, which every form uses to call them.
- `src/lib/booking-rules.ts` — who can accept, decline or cancel, and when.
- `src/lib/schedule.ts` — turns a sitter's rules into open hours (the port of the
  original `vwProviderSchedules` SQL view).
- `src/lib/time.ts` — today's date in Atlanta. Use it on the server instead of
  `dayjs()`, which follows the server's clock.
- `src/middleware.ts` — protects `/home/*` and `/admin/*`.

### Sessions

The access cookie lasts 30 minutes and the refresh cookie 14 days. When the first
runs out, middleware sends page loads through `/api/auth/refresh` and back, and
`api()` refreshes and tries again. Changing a password ends every other session.

### Who can do what

New members wait until an admin or an approved family in their neighborhood lets
them in. Sitters never approve anyone. Until then they can fill in their profile
and see neighborhood totals. Public pages never show an individual sitter.

## Mapping from the original

| Original | Here |
|---|---|
| ASP.NET `BTPHub.Api` + SQL Server | Route handlers under `/api/*` + MongoDB |
| JWT in `sessionStorage` + unused refresh flow | JWT access+refresh in HTTP-only cookies, renewed automatically |
| `vwProviderSchedules` DB view (recurrence expansion) | `src/lib/schedule.ts` (`expandRules`) incl. exclusions and biweekly repeats |
| ServiceRequest dual status (customer/provider) | Single booking status: `pending → accepted/denied`, `cancelled` |
| Buckets: upcoming/past = both-confirmed ± today; pending; cancelled | Same semantics (`src/lib/data.ts`) |
| Service types 1 Kid / 2 Kids / 1 Pet / 2 Pets | Same |
| Signup: role → age (sitters, 13+) → email → password → neighborhood | Same, plus the address step and confirm-password check |

## Deliberate fixes over the original

The original shipped with a number of broken or unfinished paths; this rebuild
implements them properly rather than porting the bugs:

- Accept/Deny on pending bookings, recurring-availability creation, exclusions,
  contact + neighborhood-request forms, and admin state/neighborhood editing
  all actually work (several had missing handlers or hardcoded IDs like
  provider `1`).
- Ownership and role checks on every mutating endpoint (the original had none),
  plus availability/double-booking validation when creating a booking.
- Login shows errors; forgot-password no longer tries to log in with a
  hardcoded password; signup posts once on submit (not on every mount).
- The customer calendar route exists (`/home/customer/schedule` was linked but
  unrouted), the greeting shows the real neighborhood (was hardcoded
  "Dunmoor"), and sitter profiles show real ages/rates (was provider 1's).
- Not ported: the "Request a Service" open-request tab and the provider "Open
  Bookings" tab, both non-functional placeholders upstream.

Old URLs (`/see-neighborhoods`, `/create/...`) redirect to their new homes.
