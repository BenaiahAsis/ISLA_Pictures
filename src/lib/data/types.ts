export type PhotoData = {
  id?: string;
  src: string;
  width: number;
  height: number;
  blur?: string | null;
  alt?: string | null;
};

export const CATEGORIES = ["Weddings", "Prenup", "Couples", "Events"] as const;
export type Category = (typeof CATEGORIES)[number];

export type AlbumSummary = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  location: string;
  eventDate: string | null;
  coverage: string;
  guests: string;
  story: string;
  pullQuote: string;
  /** Link to the story's video on Facebook, or "" */
  videoUrl: string;
  featured: boolean;
  cover: PhotoData | null;
  photoCount: number;
};

export type Album = AlbumSummary & { photos: PhotoData[] };

export type Pkg = {
  id: string;
  name: string;
  forLabel: string;
  price: number;
  features: string[];
  ctaLabel: string;
  featured: boolean;
};

export type Addon = { id: string; title: string; description: string };
export type Faq = { id: string; question: string; answer: string };
export type Testimonial = { id: string; quote: string; names: string; context: string };

export type Settings = {
  heroEyebrow: string;
  heroTitle: string;
  heroSlides: { photo: PhotoData; caption: string }[];
  introEyebrow: string;
  introStatement: string;
  stats: { value: string; label: string }[];
  steps: { title: string; text: string }[];
  aboutTeaserTitle: string;
  aboutTeaserText: string;
  aboutTitle: string;
  aboutLead: string;
  aboutBody: string;
  aboutValues: { title: string; text: string }[];
  portrait: PhotoData | null;
  packagesIntro: string;
  facebookUrl: string;
  messengerUsername: string;
  instagramHandle: string;
  bookingLine: string;
};

/** Everything a page can ask for. Implemented by Supabase and by the local fallback. */
export type Backend = {
  albums(): Promise<AlbumSummary[]>;
  album(slug: string): Promise<{ album: Album; next: AlbumSummary | null } | null>;
  settings(): Promise<Settings>;
  packages(): Promise<Pkg[]>;
  addons(): Promise<Addon[]>;
  faqs(): Promise<Faq[]>;
  testimonials(): Promise<Testimonial[]>;
  strip(): Promise<PhotoData[]>;
};
