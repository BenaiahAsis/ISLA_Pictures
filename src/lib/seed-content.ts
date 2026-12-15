/**
 * Starter content for the site. Used in two places:
 *  - scripts/seed.ts uploads it to Supabase (photos go to Storage)
 *  - src/lib/data/fallback.ts serves it locally until Supabase is connected
 *
 * IMPORTANT: everything here is SAMPLE copy (from the design prototype) or
 * placeholder names taken from public album titles. The owner replaces it
 * from /admin: stories, prices, stats, testimonials, bio.
 * Text fields may use *asterisks* for italic serif emphasis.
 */

export type SeedAlbum = {
  slug: string;
  title: string;
  category: "Weddings" | "Prenup" | "Couples" | "Events";
  location: string;
  eventDate: string | null; // ISO date; null = not shown
  coverage: string;
  guests: string;
  story: string;
  pullQuote: string;
  /** folder inside seed-photos/ */
  folder: string;
  featured: boolean;
};

export const SEED_ALBUMS: SeedAlbum[] = [
  {
    slug: "jake-and-danielle",
    title: "Jake & Danielle",
    category: "Weddings",
    location: "Negros Occidental",
    eventDate: null,
    coverage: "Full day",
    guests: "",
    story:
      "Quiet moments under century-old trees before a day full of family, laughter and the kind of love that doesn’t need to be staged.",
    pullQuote: "“We forgot the camera was there. That is the whole point.”",
    folder: "jake-danielle",
    featured: true,
  },
  {
    slug: "larae-and-emman",
    title: "Larae & Emman",
    category: "Prenup",
    location: "Bacolod City",
    eventDate: null,
    coverage: "E-session",
    guests: "",
    story:
      "A relaxed, laugh-out-loud session around Bacolod’s cafés and gardens. A couple that epitomizes fun-loving, laid-back love.",
    pullQuote: "“Salt, wind, and the kind of laughter you cannot direct.”",
    folder: "larae-emman",
    featured: true,
  },
  {
    slug: "boy-and-adelfa",
    title: "Boy & Adelfa",
    category: "Weddings",
    location: "Negros Occidental",
    eventDate: null,
    coverage: "Full day",
    guests: "",
    story:
      "A wedding told through the small things: held hands, proud parents and a celebration that went on well into the evening.",
    pullQuote: "“The details are where the nerves hide.”",
    folder: "boy-adelfa",
    featured: true,
  },
  {
    slug: "adelfa-and-manuel",
    title: "Adelfa & Manuel",
    category: "Events",
    location: "Negros Occidental",
    eventDate: null,
    coverage: "Celebration",
    guests: "Family & friends",
    story:
      "Fifty years of love, celebrated with the whole family. Some of our favourite portraits are the ones of people who have simply been together for a lifetime.",
    pullQuote: "“Fifty years, and they still look at each other like that.”",
    folder: "adelfa-manuel",
    featured: true,
  },
];

export const SEED_TESTIMONIALS = [
  {
    quote:
      "We never felt posed for a second. Opening our gallery felt like reading a quiet magazine about our own love story.",
    names: "Camille & Mateo",
    context: "Wedding · Talisay",
  },
  {
    quote:
      "She noticed things we didn’t: my lola’s hands, my father’s tears. Those are the photos we print first.",
    names: "Bea & Nathan",
    context: "Wedding · Don Salvador Benedicto",
  },
  {
    quote:
      "Calm, kind and always one step ahead. Our families still talk about how easy the day felt.",
    names: "Isabela & Gabriel",
    context: "Wedding · Bacolod",
  },
];

export const SEED_PACKAGES = [
  {
    name: "Intimate",
    forLabel: "Prenups & elopements",
    price: 45000,
    features: ["4 hours of coverage", "1 lead photographer", "200+ hand-edited photos", "Private online gallery"],
    ctaLabel: "Ask about Intimate",
    featured: false,
  },
  {
    name: "Heritage",
    forLabel: "Full wedding day",
    price: 85000,
    features: [
      "10 hours of coverage",
      "Lead + associate photographer",
      "Free 2-hour prenup session",
      "500+ photos & 48-hour sneak peek",
      "10×10 linen layflat album",
    ],
    ctaLabel: "Book Heritage",
    featured: true,
  },
  {
    name: "Heirloom",
    forLabel: "Weekend celebrations",
    price: 135000,
    features: [
      "Welcome dinner + wedding day",
      "2 photographers + film rolls",
      "Full-day destination prenup",
      "800+ photos & fine-art print box",
      "Main album + 2 parent albums",
    ],
    ctaLabel: "Ask about Heirloom",
    featured: false,
  },
];

export const SEED_ADDONS = [
  { title: "Extra hour", description: "For long receptions" },
  { title: "Same-day edit", description: "A slideshow shown at your reception" },
  { title: "Parent albums", description: "Smaller copies of your album" },
  { title: "Film add-on", description: "35mm & medium-format rolls" },
];

export const SEED_FAQS = [
  {
    question: "How do we reserve our date?",
    answer:
      "A 30% reservation fee secures your date. The rest is settled before your wedding day. GCash, Maya and bank transfer are all fine.",
  },
  {
    question: "Do you travel outside Bacolod?",
    answer:
      "Yes, anywhere in Negros, and across the Philippines. Travel and accommodation are quoted separately for out-of-town events.",
  },
  {
    question: "When will we receive our photos?",
    answer: "Sneak peeks within 48 hours, and your full gallery in 4 to 6 weeks, depending on the season.",
  },
  {
    question: "Can we customise a package?",
    answer: "Of course. Tell us what matters most and we’ll build a collection around it.",
  },
  {
    question: "We’re shy in front of the camera. Is that okay?",
    answer:
      "Most couples are, at first. We use simple prompts instead of stiff poses, and most of the day you won’t even notice us.",
  },
];

/** Which seeded photos appear in the home hero (album slug + 1-based photo number). */
export const SEED_HERO = [
  { album: "jake-and-danielle", photo: 1, caption: "Jake & Danielle · Wedding" },
  { album: "larae-and-emman", photo: 1, caption: "Larae & Emman · Prenup" },
  { album: "boy-and-adelfa", photo: 1, caption: "Boy & Adelfa · Wedding" },
];

export const SEED_SETTINGS = {
  heroEyebrow: "Bacolod · Negros Occidental · Philippines",
  heroTitle: "Quiet, timeless stories in *soft Negros light*",
  introEyebrow: "Wedding & couple photography",
  introStatement: "We don’t direct your day. We *notice* it, and keep it for you like an heirloom.",
  stats: [
    { value: "7", label: "Years in Negros" },
    { value: "200+", label: "Couples" },
    { value: "4–6", label: "Weeks to gallery" },
  ],
  steps: [
    { title: "Check your date", text: "Message us your date and venue on Messenger. We usually reply within a day." },
    { title: "Plan together", text: "A relaxed call to plan your timeline, favourite spots and the people who matter most." },
    { title: "Relive it", text: "Sneak peeks within 48 hours, then your full private online gallery in 4 to 6 weeks." },
  ],
  aboutTeaserTitle: "Honest moments, *printed to last*",
  aboutTeaserText:
    "I grew up in Negros, chasing afternoon light through acacia trees. Today I photograph weddings the same way: quietly, patiently, and with an eye for the little things your family will treasure in thirty years.",
  aboutTitle: "Patient, warm, *and a little old-fashioned*",
  aboutLead:
    "ISLA Pictures began seven years ago in Bacolod with one belief: wedding photos should age like heirloom letters, never like passing trends.",
  aboutBody:
    "Growing up in Negros taught me to notice the unhurried rhythm of island afternoons: light through old acacia leaves, the quiet pride in a grandmother’s hands, and laughter that fills a courtyard long after sunset. That is what I look for on your day.",
  aboutValues: [
    { title: "Unobtrusive", text: "I rarely stage or interrupt. You stay present with your people, and I quietly keep the moments." },
    { title: "Natural light", text: "True skin tones, soft highlights and gentle contrast that won’t look dated in ten years." },
    { title: "Gently guided", text: "Not sure how to stand? I’ll give simple prompts, never stiff poses, so you always look like yourselves." },
  ],
  packagesIntro:
    "Every collection includes timeline planning, colour-graded high-resolution photos and a private online gallery to share with family abroad.",
  facebookUrl: "https://www.facebook.com/islapictures.bcd",
  messengerUsername: "islapictures.bcd",
  instagramHandle: "islapictures.ph",
  bookingLine: "Booking 2026 & 2027 dates",
};
