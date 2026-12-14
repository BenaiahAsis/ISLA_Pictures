/**
 * Static site config. Social links here are fallbacks only: from Phase 2 they
 * come from the `site_settings` table (editable in /admin), and these values
 * are used until the owner fills them in.
 */
export const SITE = {
  name: "ISLA Pictures",
  tagline: "Wedding & Couple Photography, Bacolod",
  description:
    "Fine-art wedding, prenup and couple photography in Bacolod and across Negros Occidental.",
  footerBlurb:
    "Fine-art wedding, prenup and couple photography in Bacolod and across the Philippines.",
} as const;

export const NAV = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/packages", label: "Packages" },
] as const;

export type SocialLinks = {
  facebook: string;
  messenger: string;
  instagram: string;
  instagramHandle: string;
  bookingLine: string;
};

/** Build links from what the owner saved; anything empty falls back to the Facebook page. */
export function socialLinks(input: {
  facebookUrl?: string | null;
  messengerUsername?: string | null;
  instagramHandle?: string | null;
  bookingLine?: string | null;
}): SocialLinks {
  const facebook = input.facebookUrl?.trim() || "https://www.facebook.com/";
  const user = input.messengerUsername?.trim().replace(/^@/, "");
  const ig = input.instagramHandle?.trim().replace(/^@/, "");
  return {
    facebook,
    messenger: user ? `https://m.me/${encodeURIComponent(user)}` : facebook,
    instagram: ig ? `https://www.instagram.com/${encodeURIComponent(ig)}/` : facebook,
    instagramHandle: ig ? `@${ig}` : "@islapictures.ph",
    bookingLine: input.bookingLine?.trim() || "Booking 2026 & 2027 dates",
  };
}

/** Messenger link with a pre-typed message (m.me supports ?text=). */
export function messengerWithText(messengerUrl: string, text: string) {
  if (!messengerUrl.includes("m.me/")) return messengerUrl;
  return `${messengerUrl}?text=${encodeURIComponent(text)}`;
}

/** The real ISLA Pictures page: facebook.com/islapictures.bcd (m.me/islapictures.bcd for Messenger). */
export const DEFAULT_LINKS = socialLinks({
  facebookUrl: "https://www.facebook.com/islapictures.bcd",
  messengerUsername: "islapictures.bcd",
});
