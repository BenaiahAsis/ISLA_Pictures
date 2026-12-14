/** "2026-11-05" -> "November 2026" (no timezone shifts). */
export function monthYear(iso: string | null | undefined) {
  if (!iso) return "";
  const [y, m] = iso.split("-").map(Number);
  if (!y || !m) return "";
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export const peso = (n: number) => `₱${n.toLocaleString("en-US")}`;

/** Photo aspect ratio clamped so masonry cards never get extreme. */
export function cardRatio(w: number, h: number) {
  return Math.min(4 / 3, Math.max(3 / 4, w / h));
}

/** Short place for cards: "The Ruins, Talisay" -> "The Ruins". */
export const shortPlace = (s: string) => s.split(",")[0];
