"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { setAlbumFlag } from "@/app/admin/actions";
import type { AdminAlbum } from "@/lib/admin/queries";
import { Photo } from "@/components/Photo";

type Flags = Record<string, { published: boolean; featured: boolean }>;

export function AlbumList({ albums }: { albums: AdminAlbum[] }) {
  const base: Flags = Object.fromEntries(albums.map((a) => [a.id, { published: a.published, featured: a.featured }]));
  const [flags, setFlags] = useOptimistic(base, (s, p: { id: string; flag: "published" | "featured"; value: boolean }) => ({
    ...s,
    [p.id]: { ...s[p.id], [p.flag]: p.value },
  }));
  const [error, setError] = useState("");
  const [, start] = useTransition();

  const toggle = (id: string, flag: "published" | "featured", value: boolean) => {
    setError("");
    start(async () => {
      setFlags({ id, flag, value });
      const res = await setAlbumFlag(id, flag, value);
      if (res.error) setError(res.error);
    });
  };

  if (!albums.length)
    return (
      <p className="note">
        No albums yet. <Link href="/admin/albums/new" style={{ textDecoration: "underline" }}>Create your first one</Link>.
      </p>
    );

  return (
    <div className="alist">
      {error && <p className="form-err" role="alert">{error}</p>}
      {albums.map((a) => {
        const f = flags[a.id];
        return (
          <div className="arow2" key={a.id}>
            <Link href={`/admin/albums/${a.id}`} className="arow2-main">
              <Photo
                photo={a.coverUrl ? { src: a.coverUrl, width: a.coverW, height: a.coverH, blur: a.coverBlur } : null}
                alt=""
                sizes="56px"
              />
              <span>
                <b>{a.title}</b>
                <small>
                  {a.category} · {a.photoCount} photo{a.photoCount === 1 ? "" : "s"}
                  {!f.published && " · draft"}
                </small>
              </span>
            </Link>
            <button
              className={`pill pill-btn ${f.featured ? "on" : ""}`}
              aria-pressed={f.featured}
              onClick={() => toggle(a.id, "featured", !f.featured)}
              title="Show this story on the home page"
            >
              {f.featured ? "On home page" : "Not on home"}
            </button>
            <button
              className="sw"
              role="switch"
              aria-checked={f.published}
              aria-label={`Publish ${a.title}`}
              onClick={() => toggle(a.id, "published", !f.published)}
            />
          </div>
        );
      })}
    </div>
  );
}
