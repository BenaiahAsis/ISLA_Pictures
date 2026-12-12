# ISLA Pictures: redesign notes (for Claude Code)

Use `index.html` as the design reference instead of the 14 Stitch files. It is one responsive prototype with all pages (open it in a browser and use the menu). Match its look and behaviour when building the real Next.js + Supabase site.

## Design system
- Fonts: Cormorant Garamond (headings, italics for emphasis) + Jost 300/400 (body, labels)
- Colors: paper #F6F1EA, paper-2 #EFE7DD, ink #1E1A17, ink-2 #5A5049, accent #7A5E46, blush #E9D9CB, night #14110F
- Pill buttons (999px radius), 2px photo corners, hairline dividers, subtle film-grain overlay
- Motion: fade-up on scroll, slow hero crossfade with zoom, all disabled for prefers-reduced-motion

## UX changes vs Stitch
- One responsive site instead of separate desktop/mobile files; fixed the broken links
- Hero: lighter overlay so the photos show, rotating hero photos, one clear main action: "Check your date"
- Header turns solid on scroll and hides when scrolling down; full-screen menu on mobile
- Sticky mobile bar with Messenger + "Check your date" (most clients come from Facebook)
- Home: added "How it works" (3 steps), testimonial slider, Instagram strip, end-of-page call to action
- Portfolio: masonry grid, filter chips with counts
- Album: big cover, story facts, mixed photo layout, pull quote, swipe/keyboard lightbox, "Next story" link
- Packages: highlighted middle package, add-ons, FAQ accordion; "Book" buttons pre-fill the inquiry form
- Inquiry: shorter form, tap-to-choose event type, inline validation, friendly thank-you state, Messenger option
- Admin: mobile-first with bottom tabs, auto-compression upload with progress, 1 GB storage bar (warns at 80%), publish toggles, "Reply on Messenger" on inquiries

## Replace before launch
- All photos (current ones are Stitch AI placeholders and may expire)
- Testimonials, package prices and the "7 years / 200+ couples" stats are SAMPLES: use the client's real ones
- Photographer bio and portrait, Facebook/Instagram/Messenger links (FB constant in the script)
