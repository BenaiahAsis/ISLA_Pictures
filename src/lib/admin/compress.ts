import imageCompression from "browser-image-compression";

export type Prepared = { file: File; width: number; height: number; blur: string | null };

/** Photos are shrunk in the browser before upload: max 2000px, WebP, aiming for ~400 KB. */
export async function prepareImage(original: File, onProgress?: (pct: number) => void): Promise<Prepared> {
  const file = await imageCompression(original, {
    maxSizeMB: 0.45,
    maxWidthOrHeight: 2000,
    fileType: "image/webp",
    initialQuality: 0.82,
    useWebWorker: true,
    onProgress,
  });
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const blur = tinyBlur(bitmap, width, height);
  bitmap.close();
  const name = original.name.replace(/\.[^.]+$/, "") + ".webp";
  return { file: new File([file], name, { type: "image/webp" }), width, height, blur };
}

/** 16px-wide preview shown while the real photo loads (same idea as the seed script). */
function tinyBlur(bitmap: ImageBitmap, w: number, h: number): string | null {
  try {
    const cw = 16;
    const ch = Math.max(1, Math.round((h / w) * cw));
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, cw, ch);
    const url = canvas.toDataURL("image/webp", 0.5);
    return url.length < 3900 ? url : null;
  } catch {
    return null;
  }
}
