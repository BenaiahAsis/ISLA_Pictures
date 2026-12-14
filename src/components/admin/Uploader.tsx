"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addPhoto } from "@/app/admin/actions";
import { prepareImage } from "@/lib/admin/compress";
import { browserClient } from "@/lib/supabase/browser";

type Item = {
  key: string;
  name: string;
  thumb: string;
  pct: number;
  status: "queued" | "working" | "done" | "error";
  before: number;
  after?: number;
  error?: string;
};

const MAX_ORIGINAL = 40 * 1024 * 1024;
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/** Drag-and-drop / tap-to-choose uploader for one album. */
export function Uploader({ albumId, albumSlug }: { albumId: string; albumSlug: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [items, setItems] = useState<Item[]>([]);

  const patch = (key: string, p: Partial<Item>) => setItems((cur) => cur.map((i) => (i.key === key ? { ...i, ...p } : i)));

  async function uploadOne(file: File, item: Item) {
    try {
      patch(item.key, { status: "working", pct: 2 });
      const prepared = await prepareImage(file, (p) => patch(item.key, { pct: Math.round(p * 0.6) }));
      patch(item.key, { pct: 65 });
      const path = `albums/${albumSlug}/${crypto.randomUUID()}.webp`;
      const supabase = browserClient();
      const { error } = await supabase.storage
        .from("photos")
        .upload(path, prepared.file, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
      if (error) throw new Error(error.message.includes("exceeded") ? "File is too large." : "Upload failed. Check your connection.");
      patch(item.key, { pct: 90, after: prepared.file.size });
      const res = await addPhoto(albumId, {
        path,
        width: prepared.width,
        height: prepared.height,
        bytes: prepared.file.size,
        blur: prepared.blur,
      });
      if (res.error) {
        await supabase.storage.from("photos").remove([path]); // don't leave an orphan file behind
        throw new Error(res.error);
      }
      patch(item.key, { pct: 100, status: "done" });
    } catch (e) {
      patch(item.key, { status: "error", error: e instanceof Error ? e.message : "Something went wrong." });
    }
  }

  async function start(list: FileList | File[]) {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!files.length) return;
    const batch = files.map((f) => {
      const tooBig = f.size > MAX_ORIGINAL;
      return {
        file: f,
        item: {
          key: crypto.randomUUID(),
          name: f.name,
          thumb: URL.createObjectURL(f),
          pct: 0,
          status: tooBig ? "error" : "queued",
          before: f.size,
          error: tooBig ? "Over 40 MB — too big." : undefined,
        } as Item,
      };
    });
    setItems((cur) => [...batch.map((b) => b.item), ...cur]);

    // Two at a time keeps phones responsive.
    const queue = batch.filter((b) => b.item.status === "queued");
    await Promise.all(
      [0, 1].map(async () => {
        for (let next = queue.shift(); next; next = queue.shift()) await uploadOne(next.file, next.item);
      }),
    );
    router.refresh();
    batch.forEach((b) => URL.revokeObjectURL(b.item.thumb));
  }

  return (
    <div>
      <label
        className={`drop ${over ? "over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          start(e.dataTransfer.files);
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
          <path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3M12 4v12M7 9l5-5 5 5" />
        </svg>
        <b>Drop photos here</b>
        <small>or tap to choose · JPG, PNG, HEIC</small>
        <input
          ref={input}
          type="file"
          multiple
          accept="image/*"
          hidden
          onChange={(e) => {
            if (e.target.files) start(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {items.length > 0 && (
        <div className="uploads" aria-live="polite">
          {items.map((i) => (
            <div className="up" key={i.key}>
              <div className="t" style={{ backgroundImage: `url(${i.thumb})` }} />
              <div>
                <div className="up-name">{i.name}</div>
                <div className="pb">
                  <i style={{ width: `${i.pct}%`, background: i.status === "error" ? "var(--danger)" : undefined }} />
                </div>
                {i.error && <div className="form-err">{i.error}</div>}
              </div>
              <div className="sz">
                {i.status === "done" && i.after ? `${kb(i.before)} → ${kb(i.after)}` : i.status === "queued" ? "Waiting" : i.status === "working" ? `${i.pct}%` : ""}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
