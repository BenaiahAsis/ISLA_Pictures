import { RowsEditor } from "@/components/admin/RowsEditor";
import { getRows } from "@/lib/admin/queries";

export default async function OffersPage() {
  const [packages, addons, faqs] = await Promise.all([getRows("packages"), getRows("addons"), getRows("faqs")]);
  return (
    <>
      <div className="top">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="serif">Packages</h1>
        </div>
      </div>
      <div className="stack-cards">
        <section className="card">
          <h2 className="serif">Collections</h2>
          <p className="sub" style={{ marginBottom: 18 }}>
            The packages couples choose from. Prices show as “Starts at”. The Book button opens Messenger with the package already named.
          </p>
          <RowsEditor table="packages" rows={packages} />
        </section>
        <section className="card">
          <h2 className="serif">Add-ons</h2>
          <p className="sub" style={{ marginBottom: 18 }}>Small extras shown under the packages.</p>
          <RowsEditor table="addons" rows={addons} />
        </section>
        <section className="card">
          <h2 className="serif">Questions couples ask</h2>
          <p className="sub" style={{ marginBottom: 18 }}>The first question is shown open.</p>
          <RowsEditor table="faqs" rows={faqs} />
        </section>
      </div>
    </>
  );
}
