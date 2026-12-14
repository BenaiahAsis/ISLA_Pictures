"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePhoto, reorderPhotos, setCover, setPhotoAlt } from "@/app/admin/actions";
import { Photo } from "@/components/Photo";
import type { AdminPhoto } from "@/lib/admin/queries";
import { Uploader } from "./Uploader";

export function PhotoManager({
  albumId,
  albumSlug,
  coverId,
  photos,
}: {
  albumId: string;
  albumSlug: string;
  coverId: string | null;
  photos: AdminPhoto[];
}) {
  const router = useRouter();
  const [list, setList] = useState(photos);
  const [cover, setCoverId] = useState(coverId);
  const [error, setError] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [, start] = useTransition();
  const [saved, setSaved] = useState(photos.map((p) => p.id).join());
  const [seen, setSeen] = useState(photos);

  // Pick up new uploads / deletions coming back from the server.
  if (seen !== photos) {
    setSeen(photos);
    setList(photos);
    setCoverId(coverId);
    setSaved(photos.map((p) => p.id).join());
  }

  const save = (next: AdminPhoto[]) => {
    setList(next);
    const ids = next.map((p) => p.id);
    if (ids.join() === saved) return;
    setError("");
    start(async () => {
      const res = await reorderPhotos(albumId, ids);
      if (res.error) setError(res.error);
      else setSaved(ids.join());
    });
  };

  const move = (id: string, to: number) => {
    const from = list.findIndex((p) => p.id === id);
    if (from < 0 || to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    next.splice(to, 0, next.splice(from, 1)[0]);
    save(next);
  };

  const remove = (p: AdminPhoto) => {
    if (!confirm("Delete this photo? This can't be undone.")) return;
    setError("");
    start(async () => {
      const res = await deletePhoto(p.id);
      if (res.error) setError(res.error);
      else {
        setList((cur) => cur.filter((x) => x.id !== p.id));
        router.refresh();
      }
    });
  };

  const makeCover = (id: string) => {
    setCoverId(id);
    start(async () => {
      const res = await setCover(albumId, id);
      if (res.error) setError(res.error);
    });
  };

  const effectiveCover = cover ?? list[0]?.id ?? null;

  return (
    <div>
      <Uploader albumId={albumId} albumSlug={albumSlug} />
      {error && <p className="form-err" role="alert" style={{ marginTop: 12 }}>{error}</p>}
      {list.length > 0 && (
        <>
          <p className="sub" style={{ margin: "22px 0 12px" }}>
            {list.length} photo{list.length === 1 ? "" : "s"}. Drag to reorder, or use the arrows. The first photos show first in the gallery.
          </p>
          <ul className="pgrid">
            {list.map((p, i) => (
              <li
                key={p.id}
                className={`pcard ${dragId === p.id ? "drag" : ""}`}
                draggable
                onDragStart={() => setDragId(p.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragId && dragId !== p.id) move(dragId, i);
                  setDragId(null);
                }}
              >
                <div className="pthumb">
                  <Photo photo={{ src: p.url, width: p.width, height: p.height, blur: p.blur }} alt={p.alt} sizes="220px" />
                  {effectiveCover === p.id && <span className="pill cover-pill">Cover</span>}
                </div>
                <input
                  className="alt-in"
                  defaultValue={p.alt}
                  placeholder="Describe this photo"
                  aria-label="Photo description"
                  maxLength={200}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v !== p.alt) start(async () => void (await setPhotoAlt(p.id, v)));
                  }}
                />
                <div className="pactions">
                  <button className="sbtn" onClick={() => move(p.id, i - 1)} disabled={i === 0} aria-label="Move earlier">
                    ←
                  </button>
                  <button className="sbtn" onClick={() => move(p.id, i + 1)} disabled={i === list.length - 1} aria-label="Move later">
                    →
                  </button>
                  <button className="sbtn" onClick={() => makeCover(p.id)} disabled={effectiveCover === p.id}>
                    Cover
                  </button>
                  <button className="sbtn danger" onClick={() => remove(p)} aria-label="Delete photo">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
