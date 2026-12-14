import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumForm } from "@/components/admin/AlbumForm";
import { DeleteAlbumButton } from "@/components/admin/DeleteAlbumButton";
import { PhotoManager } from "@/components/admin/PhotoManager";
import { getAdminAlbum } from "@/lib/admin/queries";

export default async function EditAlbumPage({ params }: PageProps<"/admin/albums/[id]">) {
  const { id } = await params;
  const found = await getAdminAlbum(id);
  if (!found) notFound();
  const { album, photos } = found;
  return (
    <>
      <div className="top">
        <div>
          <Link href="/admin" className="sub">
            ← All albums
          </Link>
          <h1 className="serif">{album.title}</h1>
        </div>
        {album.published && (
          <Link className="btn btn-ghost" href={`/portfolio/${album.slug}`} target="_blank" style={{ height: 46 }}>
            View on site ↗
          </Link>
        )}
      </div>
      <div className="stack-cards">
        <section className="card">
          <h2 className="serif">Photos</h2>
          <PhotoManager albumId={album.id} albumSlug={album.slug} coverId={album.coverPhotoId} photos={photos} />
        </section>
        <section className="card">
          <h2 className="serif">Details</h2>
          <AlbumForm album={album} />
        </section>
        <section className="card danger-zone">
          <h2 className="serif">Delete album</h2>
          <p className="sub">Removes the album and all of its photos from the website and from storage. This can&apos;t be undone.</p>
          <DeleteAlbumButton id={album.id} title={album.title} count={photos.length} />
        </section>
      </div>
    </>
  );
}
