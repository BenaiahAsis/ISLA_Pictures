# ISLA Pictures: build plan

Reference: `design/index.html` (prototype) and `design/DESIGN-NOTES.md`. The prototype is the spec: same fonts, colors, spacing, motion and layouts.

## Decisions so far
- Seed photos: the owner's real photos (folder still to be given), uploaded to Supabase Storage by a seed script
- Admin login: email + password. Public sign-up is turned off, and only users listed in an `admins` table can write
- **No inquiry form.** Inquiries happen on Messenger. The Inquire page keeps the prototype's layout, but the form is replaced by a "what to send us" checklist and a big "Message us on Messenger" button. The message is pre-typed through `m.me/<page>?text=…`, and the "Book" buttons (`/inquire?pkg=Heritage`) put that package into it. There's no `inquiries` table and no inquiries tab in the admin; the dashboard links to the Facebook Page inbox instead
- Code: git repo here, then GitHub, with Vercel deploying on every push

## Stack
- Next.js (App Router) + TypeScript + Tailwind v4
- Theme tokens in `@theme`: colors `paper #F6F1EA`, `paper-2 #EFE7DD`, `paper-3 #E6DBCE`, `ink #1E1A17`, `ink-2 #5A5049`, `ink-3 #8C8178`, `accent #7A5E46`, `accent-2 #9C7B5E`, `blush #E9D9CB`, `night #14110F`, `ok #4B6B52`, `warn #9A6A2C`, plus `line` / `line-2` hairlines. Fonts: Cormorant Garamond (`font-serif`) and Jost (`font-sans`) via `next/font`, ease `cubic-bezier(.2,.7,.1,1)`
- The prototype's type scale and pieces (`d1/d2/d3`, `eyebrow`, `lead`, `btn-*`, `link`, `chip`, film grain) become Tailwind component classes, so the numbers match the prototype exactly
- `@supabase/ssr` for auth cookies, plus server actions for every write
- `next/image` with blur placeholders (a tiny blurred preview made at upload time and stored with each photo)
- `browser-image-compression` for admin uploads (max 2000px, about 400 KB, WebP, runs in a web worker)

## Components (from the prototype)
Layout: `Header` (transparent over the hero, solid after scrolling, hides when scrolling down), `MobileMenu` (full screen, staggered links), `Footer`, `MobileBar` (Messenger + "Check your date", shown after scrolling, hidden on Inquire and in admin), `Reveal` (fade-up on scroll), `Photo` (warm placeholder, fade-in, fallback when an image fails), `CtaBanner`, `PageHero`
Home: `HeroSlider` (crossfade, slow zoom, progress dots, caption), `IntroStats`, `FeaturedStories` (4-tile editorial grid), `AboutTeaser`, `HowItWorks`, `TestimonialSlider`, `PhotoStrip`
Portfolio: `FilterChips` (with counts), `MasonryGrid`, `StoryCard`
Album: `AlbumHero`, `StoryFacts`, `AlbumGallery` (repeating full/half/wide/tall layout, pull quote after photo 5), `Lightbox` (swipe, arrow keys, Esc, focus return), `NextStory`
About: `ValuesGrid`. Packages: `PackageCard` (middle one highlighted and shown first on mobile), `AddOns`, `FaqAccordion`. Inquire: `MessengerInquiry` (checklist + pre-typed Messenger button, `?pkg=` puts the package in the message), `MessengerCard`
Admin: `AdminShell` (dark sidebar on desktop, bottom tabs on phones), `Card`, `Switch`, `DropZone` + `UploadRow` (real compression and upload progress), `StorageMeter`, `AlbumRow`, plus form fields

## Database (Supabase Postgres)
| Table | Main columns |
|---|---|
| `albums` | slug, title ("Camille & Mateo"), category (Weddings/Prenup/Couples/Events), location, event_date, coverage, guests, story, pull_quote, cover_photo_id, published, featured (home page), sort_order |
| `photos` | album_id, storage_path, width, height, bytes, blur_data_url, alt, sort_order |
| `packages` | name, for_label, price, features[], cta_label, featured, sort_order |
| `addons`, `faqs`, `testimonials` | text fields + sort_order (testimonials: quote, names, where) |
| `site_settings` (1 row) | hero slides (photo + caption ×3), intro statement + 3 stats, about texts, values, portrait photo, social links (Facebook page, Messenger username, IG handle), booking line |
| `admins` | user_id → auth.users |

RLS: anyone can read published albums and their photos and all page content; only `is_admin()` can write. The Storage bucket `photos` is public to read, admin-only to write. The storage bar uses a database function that adds up the real file sizes in the bucket.

## Phases (stop after each for testing)
1. **Setup + layout + schema**: Next.js app, tokens, fonts, grain, Header/Menu/Footer/MobileBar/Reveal on a placeholder home page; SQL migration with tables, RLS, bucket and policies
2. **Public pages**: Home, Portfolio, Album, About, Packages, Inquire, all read from Supabase; seed script (sample texts from the prototype plus the owner's photos, with blur previews); Messenger inquiry with the package pre-typed
3. **Admin I**: login, protected `/admin`, albums CRUD (publish / home-page toggles, cover, category, story), drag-and-drop upload with compression and progress, reorder (drag on desktop, up/down buttons on phones) and delete photos
4. **Admin II**: About/packages/add-ons/FAQ/testimonials/settings editors (incl. Messenger/Facebook/Instagram links), "Open Messenger inbox" link, storage meter (warns at 80%)
5. **SEO + launch**: metadata per page, Open Graph images (an album's cover for album links), favicon, sitemap.xml + robots.txt, Lighthouse pass, keep-alive cron, Vercel deploy at islapictures.vercel.app

## Notes / limits
- **Supabase free projects pause after 7 days with no activity.** Phase 5 adds a free daily Vercel cron that pings the database so the site never pauses.
- The Vercel free plan has a monthly image-optimization quota. Uploads are already 2000px WebP, which keeps this light; if the site ever goes over, photos still show without resizing.
- The Instagram strip shows chosen site photos that link to the IG profile. A live Instagram feed needs Meta app tokens and isn't worth it here.
- Content edits in admin refresh the public pages right away (`revalidatePath`).
