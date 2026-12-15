"use client";

import { useActionState } from "react";
import { createAlbum, updateAlbum } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/data/types";
import type { AdminAlbum } from "@/lib/admin/queries";

export function AlbumForm({ album }: { album?: AdminAlbum }) {
  const [state, action, pending] = useActionState(album ? updateAlbum.bind(null, album.id) : createAlbum, undefined);
  return (
    <form action={action} className="agrid">
      <div className="f full">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" defaultValue={album?.title} placeholder="Camille & Mateo" required maxLength={120} />
      </div>
      <div className="f">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={album?.category ?? "Weddings"}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="f">
        <label htmlFor="event_date">Date</label>
        <input id="event_date" name="event_date" type="date" defaultValue={album?.eventDate ?? ""} />
      </div>
      <div className="f full">
        <label htmlFor="location">Location</label>
        <input id="location" name="location" defaultValue={album?.location} placeholder="The Ruins, Talisay" />
      </div>
      <div className="f">
        <label htmlFor="coverage">Coverage</label>
        <input id="coverage" name="coverage" defaultValue={album?.coverage} placeholder="10 hours" />
      </div>
      <div className="f">
        <label htmlFor="guests">Guests</label>
        <input id="guests" name="guests" defaultValue={album?.guests} placeholder="80 guests" />
      </div>
      <div className="f full">
        <label htmlFor="story">Story</label>
        <textarea id="story" name="story" defaultValue={album?.story} placeholder="A few sentences about the day…" rows={5} />
      </div>
      <div className="f full">
        <label htmlFor="pull_quote">Highlighted quote (optional)</label>
        <input id="pull_quote" name="pull_quote" defaultValue={album?.pullQuote} placeholder="A line shown large in the middle of the gallery" />
      </div>
      <div className="f full">
        <label htmlFor="video_url">Video on Facebook (optional)</label>
        <input
          id="video_url"
          name="video_url"
          type="url"
          defaultValue={album?.videoUrl}
          placeholder="https://www.facebook.com/reel/…"
        />
      </div>
      <div className="f full form-foot">
        <button className="btn btn-dark" disabled={pending} type="submit">
          {pending ? "Saving…" : album ? "Save changes" : "Create album"}
        </button>
        {state?.error && <span className="form-err" role="alert">{state.error}</span>}
        {state?.ok && <span className="form-ok" role="status">Saved ✓</span>}
      </div>
    </form>
  );
}
