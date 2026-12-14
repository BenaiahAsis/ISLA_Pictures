import { getStorageUsage } from "@/lib/admin/queries";

const gb = (n: number) => (n / 1024 / 1024 / 1024).toFixed(2);

/** Photo storage vs the free 1 GB. Turns amber at 80% with a plain-language warning. */
export async function StorageMeter() {
  const u = await getStorageUsage();
  if (!u)
    return (
      <section className="card">
        <h2 className="serif">Storage</h2>
        <p className="note">Couldn&apos;t read storage use. Check that the latest database setup (SQL) has been run.</p>
      </section>
    );
  const pct = Math.min(100, (u.used / u.limit) * 100);
  const warn = pct >= 80;
  const left = Math.max(0, u.limit - u.used);
  const morePhotos = Math.floor(left / u.avgPhoto);
  return (
    <section className="card">
      <h2 className="serif">Storage</h2>
      <p className="sub">Included in your plan</p>
      <div className={`meter ${warn ? "warn" : ""}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Storage used">
        <i style={{ width: `${pct}%` }} />
      </div>
      <p className="big-n">
        {gb(u.used)} GB <small>of 1 GB</small>
      </p>
      <p className="sub" style={{ marginTop: 6 }}>
        {gb(left)} GB left · about {morePhotos.toLocaleString("en-US")} more photos
      </p>
      {warn && (
        <p className="note warn-note">
          Storage is {Math.round(pct)}% full. Remove photos you don&apos;t need, or ask your developer about upgrading the plan, before uploads stop working.
        </p>
      )}
    </section>
  );
}
