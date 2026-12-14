import { ImageResponse } from "next/og";
import { siteUrl } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** Fetch a photo and crop it to a 1200x630 JPEG (about 100 KB, light enough for WhatsApp previews). */
async function photoJpeg(src: string | null | undefined): Promise<Buffer | null> {
  if (!src) return null;
  try {
    const url = src.startsWith("http") ? src : `${siteUrl()}${src}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const { default: sharp } = await import("sharp");
    return await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 72, mozjpeg: true })
      .toBuffer();
  } catch {
    return null;
  }
}

/**
 * The share-preview image. With a photo it is the photo itself (small JPEG; the link preview
 * already shows the page title next to it). Without one, a simple text card.
 */
export async function ogCard({ title, kicker, photo }: { title: string; kicker?: string; photo?: string | null }) {
  const jpg = await photoJpeg(photo);
  if (jpg) {
    return new Response(new Uint8Array(jpg), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    });
  }
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#1E1A17",
          color: "#F6F1EA",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72, width: "100%", height: "100%" }}>
          {kicker && (
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, textTransform: "uppercase", opacity: 0.85, marginBottom: 18 }}>{kicker}</div>
          )}
          <div style={{ display: "flex", fontSize: title.length > 28 ? 76 : 96, lineHeight: 1.05, fontWeight: 300 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, textTransform: "uppercase", marginTop: 34, opacity: 0.9 }}>ISLA PICTURES</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
