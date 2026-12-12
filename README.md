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
