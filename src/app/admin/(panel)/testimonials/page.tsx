import { RowsEditor } from "@/components/admin/RowsEditor";
import { getRows } from "@/lib/admin/queries";

export default async function TestimonialsPage() {
  const rows = await getRows("testimonials");
  return (
    <>
      <div className="top">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="serif">Kind words</h1>
        </div>
      </div>
      <section className="card">
        <p className="sub" style={{ marginBottom: 18 }}>What couples said, shown in the slider on the home page. Only use words they have agreed to share.</p>
        <RowsEditor table="testimonials" rows={rows} />
      </section>
    </>
  );
}
