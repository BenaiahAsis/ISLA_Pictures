# ISLA Pictures

Website for ISLA Pictures (wedding, prenup and couple photography, Bacolod), with a private `/admin` so the owner can upload photos and edit the site himself.

- Design reference: [`design/index.html`](design/index.html) and [`design/DESIGN-NOTES.md`](design/DESIGN-NOTES.md)
- Build plan and phases: [`BUILD-PLAN.md`](BUILD-PLAN.md)
- Stack: Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · Supabase (Postgres, Storage, Auth) · Vercel

## Run locally

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

## Supabase setup (one time)

1. Create a free project at https://supabase.com. A region close to the Philippines (Singapore) is fastest.
2. **Run the schema:** Dashboard → **SQL Editor** → New query → paste all of [`supabase/migrations/20261212000000_init.sql`](supabase/migrations/20261212000000_init.sql) → **Run**. It creates the tables, Row Level Security rules, the public `photos` storage bucket and its upload rules.
3. **Keys:** Dashboard → **Project Settings → API**. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`: the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: the `anon` / publishable key (safe in the browser; RLS protects the data)
   - `SUPABASE_SERVICE_ROLE_KEY`: the `service_role` / secret key, **used only by the local seed script**. Never put it in Vercel or share it.
4. **Turn off public sign-ups:** Dashboard → **Authentication → Sign In / Providers** → disable "Allow new users to sign up". Only the owner's account will exist.

## Create the owner login (Phase 3)

1. Dashboard → **Authentication → Users → Add user → Create new user**: the owner's email + a password, with "Auto confirm" ticked.
2. Copy the new user's **UID**, then in the **SQL Editor** run:
   ```sql
   insert into public.admins (user_id) values ('PASTE-UID-HERE');
   ```
   Only users in `admins` can change anything; everyone else is read-only.

## Load the starter content (Phase 2)

The public pages read everything from Supabase. Until it is connected, the site shows the same starter content from the local `seed-photos/` folder (so `npm run dev` always works).

1. Make sure the schema is installed and `.env.local` is filled in (steps above).
2. Put the stand-in photos in `seed-photos/<folder>/` (already there on this computer; the folder is git-ignored and never pushed).
3. Run:
   ```powershell
   npm run seed
   ```
   It resizes each photo to max 2000 px WebP, makes a blur preview, uploads to Storage, and fills the stories, packages, FAQs, testimonials and site text. Use `npm run seed -- --reset` to wipe and reload, or `npm run seed -- --dry-run` to test the photo processing without touching Supabase.
4. Restart `npm run dev`. The site now reads from Supabase (the `/dev-photos` route turns itself off).

**All text and the stats/prices/testimonials in the starter content are samples**, and the couples' names come from public album titles. The owner replaces them from `/admin` (Phase 3 and 4).

## Using the studio (`/admin`)

Sign in at `/admin` with the owner email and password. Albums: create one, add photos (drag in or tap to choose; they are shrunk to 2000 px WebP in the browser first), drag to reorder, pick the cover, delete. The switches on the dashboard publish an album and show it on the home page. Changes appear on the public site immediately. Page text, packages and the storage meter arrive in Phase 4.

## Deploy to Vercel (free)

1. Push the code to GitHub (done). Then at https://vercel.com → **Add New → Project** → import `ISLA_Pictures`. Framework is detected as Next.js; leave the build settings alone.
2. Before the first deploy, add these **Environment Variables** (Production, Preview and Development):
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: same as `.env.local`.
   - `CRON_SECRET`: any long random string (it protects the daily keep-alive call).
   - `NEXT_PUBLIC_SITE_URL`: leave empty at first (the Vercel address is used automatically). Set it to `https://yourdomain.com` once a custom domain is connected.
   - **Do NOT add `SUPABASE_SERVICE_ROLE_KEY`.** It is only for the local seed script.
3. Click **Deploy**. To get the `islapictures.vercel.app` address, name the project `islapictures` (Project Settings → General), if the name is free.
4. In Supabase: **Authentication → URL Configuration** → set **Site URL** to the live address.
5. Custom domain later: Vercel → Project → **Settings → Domains** → add it, follow the DNS steps, then update `NEXT_PUBLIC_SITE_URL` and redeploy.

**Keep-alive:** [`vercel.json`](vercel.json) calls `/api/keepalive` once a day. It pings the database so Supabase's free plan never pauses the project for inactivity.

**SEO built in:** page titles and descriptions, canonical links, share-preview images (home and each story use their cover photo), a favicon, `/sitemap.xml` (updates as albums are published), `/robots.txt` (keeps `/admin` out of search), and business info for Google. After launch, submit `https://yourdomain.com/sitemap.xml` in Google Search Console.

## Inquiries

There is no inquiry form. The Inquire page and every "Book" button open Messenger (`m.me/<page>`) with a ready-to-fill message, and the chosen package (`/inquire?pkg=Heritage`) is included. The Messenger username and Facebook/Instagram links are in the `site_settings` table and editable in the admin in Phase 4.
