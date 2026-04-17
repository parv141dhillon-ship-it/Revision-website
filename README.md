# Revisely — Revision resources for students

A clean, accessible platform where students discover trusted revision resources and
educators share their own content. Built with Next.js 14, TypeScript, Tailwind, Prisma
and NextAuth.

## Features

- **Clean, accessible UI** — semantic landmarks, keyboard-focus styles, skip-to-content link, responsive down to 320px.
- **Robust search** — full-text search across titles, descriptions, tags, and subjects, with filters for subject, level, and resource type, plus sorting (recent, top-rated, A–Z).
- **User management** — email/password auth with NextAuth. Roles: `STUDENT` (browse/review), `EDUCATOR` (upload), `ADMIN`.
- **Ratings & reviews** — 1–5 star rating with optional comment; one review per user per resource (editable).
- **Scalable architecture** — Prisma models are database-agnostic (swap SQLite → Postgres by changing `DATABASE_URL` + provider). API routes are stateless and ready for serverless deployment.

## Tech stack

| Layer       | Choice                                |
|-------------|---------------------------------------|
| Framework   | Next.js 14 (App Router, RSC)          |
| Language    | TypeScript                            |
| UI          | Tailwind CSS                          |
| Data        | Prisma + SQLite (dev) / Postgres (prod) |
| Auth        | NextAuth (Credentials)                |
| Validation  | Zod                                   |

## Local setup

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and set NEXTAUTH_SECRET to a long random string.

# 3. Create the database schema
npx prisma db push

# 4. (optional) Seed example users and resources
npm run db:seed

# 5. Start the dev server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

Seeded accounts:

- Educator: `ada@example.com` / `password123`
- Student:  `sam@example.com` / `password123`

## Project structure

```
app/              # Routes (App Router)
  api/            # REST-ish route handlers
    auth/         # NextAuth + registration
    resources/    # CRUD + reviews
  browse/         # Search & filtering page
  resources/[id]/ # Resource detail
  upload/         # Educator upload form
  login/, register/, profile/, about/, accessibility/
components/       # Shared UI: Navbar, SearchBar, ResourceCard, RatingStars, ReviewForm
lib/              # prisma + auth singletons
prisma/           # schema + seed
types/            # NextAuth session typings
```

## Scaling path

- **Database**: swap to PostgreSQL by changing `provider` in `prisma/schema.prisma` and the `DATABASE_URL`. Existing queries use portable Prisma operators.
- **Search**: replace the `contains` filter in `/api/resources` with a Postgres full-text index, Meilisearch, or Algolia — API contract stays the same.
- **Files**: wire the upload form to S3/R2 pre-signed URLs and store the resulting URL in `Resource.url`.
- **Caching**: pages are already RSC-rendered with per-request DB reads; add `revalidateTag` once you move to a shared cache.
- **Moderation**: ratings aggregate is computed on read; add a materialised column when traffic grows.

## Accessibility

- All interactive elements are reachable and operable by keyboard.
- `aria-*` attributes on custom controls (rating stars, menus).
- Skip link to main content; semantic `<header>`, `<main>`, `<nav>`, `<footer>`.
- Colour contrast meets WCAG AA on all text/background pairs.

## License

MIT
