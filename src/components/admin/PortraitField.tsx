"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { setPortrait } from "@/app/admin/content-actions";
import { prepareImage } from "@/lib/admin/compress";
import { browserClient } from "@/lib/supabase/browser";

/** The photographer's portrait for the About page. Compressed in the browser like every other photo. */
export function PortraitField({ url }: { url: string | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File) {
    setBusy(true);
    setError("");
    try {
      const prepared = await prepareImage(file);
      const path = `site/portrait-${crypto.randomUUID()}.webp`;
      const { error: upErr } = await browserClient().storage.from("photos").upload(path, prepared.file, { contentType: "image/webp", cacheControl: "31536000" });
      if (upErr) throw new Error("Upload failed. Check your connection.");
      const res = await setPortrait({ path, width: prepared.width, height: prepared.height, bytes: prepared.file.size, blur: prepared.blur });
      if (res.error) {
        await browserClient().storage.from("photos").remove([path]);
        throw new Error(res.error);
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="f full">
      <label>Portrait photo</label>
      <div className="portrait-row">
        <div className="hthumb big">{url ? <Image src={url} alt="Current portrait" fill sizes="96px" /> : <span>None yet</span>}</div>
        <div>
          <button type="button" className="sbtn" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Uploading…" : url ? "Replace portrait" : "Upload portrait"}
          </button>
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
          {error && <p className="form-err">{error}</p>}
          <p className="sub" style={{ marginTop: 6 }}>Saved right away. Until you add one, the About page shows a story photo.</p>
        </div>
      </div>
    </div>
  );
}
