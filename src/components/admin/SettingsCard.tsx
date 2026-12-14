"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveSettings } from "@/app/admin/content-actions";

/** One card = one form = one Save button. Only the fields inside it are saved. */
export function SettingsCard({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  return (
    <section className="card">
      <h2 className="serif">{title}</h2>
      {hint && <p className="sub" style={{ marginBottom: 18 }}>{hint}</p>}
      <form action={action} className="agrid">
        {children}
        <div className="f full form-foot">
          <button className="btn btn-dark" disabled={pending} type="submit">
            {pending ? "Saving…" : "Save"}
          </button>
          {state?.error && <span className="form-err" role="alert">{state.error}</span>}
          {state?.ok && <span className="form-ok" role="status">Saved ✓</span>}
        </div>
      </form>
    </section>
  );
}

export function TextField({
  name,
  label,
  value,
  placeholder,
  rows,
  full = true,
  help,
}: {
  name: string;
  label: string;
  value: string;
  placeholder?: string;
  rows?: number;
  full?: boolean;
  help?: string;
}) {
  return (
    <div className={`f ${full ? "full" : ""}`}>
      <label htmlFor={name}>{label}</label>
      {rows ? (
        <textarea id={name} name={name} defaultValue={value} rows={rows} placeholder={placeholder} />
      ) : (
        <input id={name} name={name} defaultValue={value} placeholder={placeholder} />
      )}
      {help && <small className="sub">{help}</small>}
    </div>
  );
}

type Pair = Record<string, string>;

/** A short list of two-part entries (stats, steps, values), sent to the form as JSON. */
export function PairsField({
  name,
  label,
  items,
  a,
  b,
  aLabel,
  bLabel,
  long,
  max = 8,
}: {
  name: string;
  label: string;
  items: Pair[];
  a: string;
  b: string;
  aLabel: string;
  bLabel: string;
  long?: boolean;
  max?: number;
}) {
  const [rows, setRows] = useState<Pair[]>(items);
  const set = (i: number, k: string, v: string) => setRows((cur) => cur.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="f full">
      <label>{label}</label>
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
      <div className="pairs">
        {rows.map((r, i) => (
          <div className={`pair ${long ? "long" : ""}`} key={i}>
            <input aria-label={aLabel} placeholder={aLabel} value={r[a] ?? ""} onChange={(e) => set(i, a, e.target.value)} />
            {long ? (
              <textarea aria-label={bLabel} placeholder={bLabel} rows={2} value={r[b] ?? ""} onChange={(e) => set(i, b, e.target.value)} />
            ) : (
              <input aria-label={bLabel} placeholder={bLabel} value={r[b] ?? ""} onChange={(e) => set(i, b, e.target.value)} />
            )}
            <button type="button" className="sbtn danger" onClick={() => setRows((cur) => cur.filter((_, j) => j !== i))} aria-label="Remove">
              ×
            </button>
          </div>
        ))}
      </div>
      {rows.length < max && (
        <button type="button" className="sbtn" style={{ alignSelf: "flex-start" }} onClick={() => setRows((c) => [...c, { [a]: "", [b]: "" }])}>
          + Add
        </button>
      )}
    </div>
  );
}
