# Notice Board

A full CRUD notice board built with Next.js (Pages Router), Prisma, and a hosted MySQL database.

Notices are listed as responsive cards. Urgent notices are always sorted above Normal
ones — enforced by the database query (`orderBy` on the `priority` field), not by
sorting in the browser. Create, edit, and delete all run through API routes under
`pages/api/notices/`, with validation enforced server-side.

## Tech stack

- **Framework:** Next.js 14, Pages Router
- **Database access:** Prisma
- **Database:** MySQL (built/tested against TiDB Cloud's free tier; Postgres via
  Neon/Supabase also works with two one-line schema changes, see `prisma/schema.prisma`)
- **Styling:** Tailwind CSS
- **Hosting:** Vercel (Hobby/free tier)

## Running locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up a free hosted database.** Recommended: [TiDB Cloud](https://tidbcloud.com)
   (MySQL-compatible, free "Serverless" tier, no credit card required).

   - Create a Serverless cluster.
   - Open the cluster's **Connect** panel and copy the connection string.
   - It looks like: `mysql://<user>:<password>@<host>:4000/<database>?sslaccept=strict`

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Paste your connection string into `.env` as `DATABASE_URL`.

4. **Push the schema to your database**

   ```bash
   npx prisma db push
   ```

5. **(Optional) Seed a few sample notices**

   ```bash
   npx prisma db seed
   ```

6. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Push this repository to a public GitHub repo.
2. In Vercel, **Add New Project** → import the repo.
3. Add an environment variable `DATABASE_URL` (same value as your local `.env`) in
   the Vercel project settings.
4. Deploy. `postinstall` runs `prisma generate` automatically, and `npm run build`
   runs `prisma generate && next build`, so no extra build configuration is needed.
5. Make sure the deployment's visibility is set to **Public** (no Vercel
   authentication/team gating), so it opens for anyone without logging in.

## Project structure

```
pages/
  index.js                  # Notice list (SSR, Urgent-first via Prisma orderBy)
  notices/new.js             # Create form
  notices/[id]/edit.js       # Edit form (SSR loads existing notice)
  api/notices/index.js       # GET (list) / POST (create)
  api/notices/[id].js        # GET (one) / PUT (update) / DELETE
components/
  NoticeCard.js               # Single notice card (badge, edit/delete)
  NoticeForm.js                # Shared create/edit form + client-side checks
  ConfirmDialog.js              # Delete confirmation modal
lib/
  prisma.js                     # Prisma client singleton
  validateNotice.js              # Server-side validation (single source of truth)
prisma/
  schema.prisma                   # Notice model, Category/Priority enums
  seed.js                          # Optional sample data
```

## Design notes

- **Validation** lives in `lib/validateNotice.js` and runs inside both the
  `POST /api/notices` and `PUT /api/notices/[id]` handlers — never trusting the
  browser. The client also checks required fields for instant feedback, but a
  request with missing/invalid data is rejected with `400` and field-level errors
  regardless of what the browser sent.
- **Urgent-first ordering** relies on the `Priority` enum being declared as
  `[Urgent, Normal]` in `schema.prisma`. Both MySQL and Postgres sort enum
  columns ascending by declaration order, so `orderBy: { priority: 'asc' }`
  is enough — no array sorting happens outside the database.
- **Image upload** (bonus) stores the image as a base64 data URL in a
  `LongText` column, so no external storage/paid service is needed to satisfy
  the free-tier constraint. Fine for an assignment-scale app; see below for
  what I'd change with more time.

## One thing I'd improve with more time

Store images in object storage (e.g. Vercel Blob or an S3-compatible free
tier) and save only the URL in the database, instead of inlining base64 image
data in the `Notice` row. That would keep row sizes small and page loads fast
as the board grows, and would let images be cached/served via CDN rather than
through the Next.js server on every request.

## Where and how AI was used

AI (Claude) was used to scaffold and write the bulk of this project — the
Prisma schema, API routes, shared validation module, React components, and
the Tailwind styling/layout — from the assignment brief. I reviewed the
generated code, adjusted the enum-ordering approach for the Urgent-first
requirement, and verified the CRUD flow end-to-end (create → list → edit →
delete with confirmation) against a real TiDB Cloud database before
deploying to Vercel.
