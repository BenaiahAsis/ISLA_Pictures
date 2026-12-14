import Link from "next/link";
import { AlbumForm } from "@/components/admin/AlbumForm";

export default function NewAlbumPage() {
  return (
    <>
      <div className="top">
        <div>
          <Link href="/admin" className="sub">
            ← All albums
          </Link>
          <h1 className="serif">New album</h1>
        </div>
      </div>
      <section className="card">
        <p className="sub" style={{ marginBottom: 20 }}>
          Fill in the basics first. You can add photos on the next screen.
        </p>
        <AlbumForm />
      </section>
    </>
  );
}
