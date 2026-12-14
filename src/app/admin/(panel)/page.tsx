import Link from "next/link";
import { Suspense } from "react";
import { StorageMeter } from "@/components/admin/StorageMeter";
import { AlbumList } from "@/components/admin/AlbumList";
import { QuickUpload } from "@/components/admin/QuickUpload";
import { listAdminAlbums } from "@/lib/admin/queries";

export default async function Dashboard() {
  const albums = await listAdminAlbums();
  return (
    <>
      <div className="top">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="serif">Your albums</h1>
        </div>
        <Link className="btn btn-dark" href="/admin/albums/new" style={{ height: 46 }}>
          + New album
        </Link>
      </div>
      <div className="cards">
        <section className="card">
          <div className="card-head">
            <h2 className="serif">Albums</h2>
            <span className="sub">Switch on to publish</span>
          </div>
          <AlbumList albums={albums} />
        </section>
        <section className="card">
          <h2 className="serif">Upload photos</h2>
          <p className="sub">Photos are resized and compressed automatically. No need to edit them first.</p>
          <QuickUpload albums={albums.map((a) => ({ id: a.id, title: a.title, slug: a.slug }))} />
        </section>
        <Suspense fallback={<section className="card"><h2 className="serif">Storage</h2></section>}>
          <StorageMeter />
        </Suspense>
      </div>
    </>
  );
}
