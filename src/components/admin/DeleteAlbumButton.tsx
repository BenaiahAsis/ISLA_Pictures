"use client";

import { useState, useTransition } from "react";
import { deleteAlbum } from "@/app/admin/actions";

export function DeleteAlbumButton({ id, title, count }: { id: string; title: string; count: number }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <button
        className="sbtn danger"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete “${title}” and its ${count} photo${count === 1 ? "" : "s"}? This can't be undone.`)) return;
          start(async () => {
            const res = await deleteAlbum(id);
            if (res?.error) setError(res.error);
          });
        }}
      >
        {pending ? "Deleting…" : "Delete this album"}
      </button>
      {error && <p className="form-err" role="alert">{error}</p>}
    </>
  );
}
