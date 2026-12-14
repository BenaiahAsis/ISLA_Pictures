"use client";

import { useState } from "react";
import Link from "next/link";
import { Uploader } from "./Uploader";

/** Dashboard shortcut: pick an album, then drop photos. The slug comes from the album list. */
export function QuickUpload({ albums }: { albums: { id: string; title: string; slug: string }[] }) {
  const [id, setId] = useState(albums[0]?.id ?? "");
  const current = albums.find((a) => a.id === id);
  if (!albums.length) return <p className="note">Create an album first, then you can add photos to it.</p>;
  return (
    <>
      <div className="f" style={{ marginTop: 16 }}>
        <label htmlFor="alb">Add to album</label>
        <select id="alb" value={id} onChange={(e) => setId(e.target.value)}>
          {albums.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </select>
      </div>
      {current && <Uploader key={current.id} albumId={current.id} albumSlug={current.slug} />}
      {current && (
        <p className="sub" style={{ marginTop: 12 }}>
          <Link href={`/admin/albums/${current.id}`} style={{ textDecoration: "underline" }}>
            Arrange or delete photos in this album
          </Link>
        </p>
      )}
    </>
  );
}
