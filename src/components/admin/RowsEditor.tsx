"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveRows } from "@/app/admin/content-actions";
import { ROW_TABLES, type Field, type RowData, type RowTable } from "@/lib/admin/rows";

type Local = RowData & { _k: string };
const blank = (table: RowTable): Local => {
  const row: Local = { _k: crypto.randomUUID() };
  for (const f of ROW_TABLES[table].fields) row[f.key] = f.type === "bool" ? table === "testimonials" : f.type === "lines" ? [] : f.type === "number" ? 0 : "";
  return row;
};
const tag = (rows: RowData[]): Local[] => rows.map((r) => ({ ...r, _k: r.id ?? crypto.randomUUID() }));

function Input({ f, value, onChange }: { f: Field; value: RowData[string]; onChange: (v: string | number | boolean | string[]) => void }) {
  const id = useId();
  if (f.type === "bool")
    return (
      <label className="check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /> {f.label}
      </label>
    );
  return (
    <div className="f">
      <label htmlFor={id}>{f.label}</label>
      {f.type === "textarea" || f.type === "lines" ? (
        <textarea
          id={id}
          rows={f.type === "lines" ? 5 : 3}
          value={f.type === "lines" ? (value as string[]).join("\n") : String(value)}
          placeholder={f.placeholder}
          onChange={(e) => onChange(f.type === "lines" ? e.target.value.split("\n") : e.target.value)}
        />
      ) : (
        <input
          id={id}
          type={f.type === "number" ? "number" : "text"}
          inputMode={f.type === "number" ? "numeric" : undefined}
          min={f.type === "number" ? 0 : undefined}
          value={String(value)}
          placeholder={f.placeholder}
          maxLength={f.max}
          onChange={(e) => onChange(f.type === "number" ? Number(e.target.value) : e.target.value)}
        />
      )}
    </div>
  );
}

/** Edit a whole list on one screen: add, reorder, remove, then Save once. */
export function RowsEditor({ table, rows: initial }: { table: RowTable; rows: RowData[] }) {
  const cfg = ROW_TABLES[table];
  const router = useRouter();
  const [rows, setRows] = useState<Local[]>(() => tag(initial));
  const [seen, setSeen] = useState(initial);
  const [msg, setMsg] = useState<{ error?: string; ok?: boolean }>({});
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();

  if (seen !== initial) {
    setSeen(initial);
    setRows(tag(initial));
    setDirty(false);
  }

  const edit = (k: string, key: string, v: RowData[string]) => {
    setRows((cur) => cur.map((r) => (r._k === k ? { ...r, [key]: v } : r)));
    setDirty(true);
    setMsg({});
  };
  const move = (i: number, to: number) => {
    if (to < 0 || to >= rows.length) return;
    const next = [...rows];
    next.splice(to, 0, next.splice(i, 1)[0]);
    setRows(next);
    setDirty(true);
    setMsg({});
  };

  const save = () =>
    start(async () => {
      setMsg({});
      const res = await saveRows(table, rows.map(({ _k, ...r }) => (void _k, r)));
      if (res.error) setMsg({ error: res.error });
      else {
        setMsg({ ok: true });
        setDirty(false);
        router.refresh();
      }
    });

  return (
    <div>
      {rows.length === 0 && <p className="note">Nothing here yet. Add the first {cfg.noun}.</p>}
      <div className="rows">
        {rows.map((r, i) => (
          <div className="rowcard" key={r._k}>
            <div className="rowcard-head">
              <b>{String(r[cfg.titleKey] || `New ${cfg.noun}`)}</b>
              <span className="pactions">
                <button type="button" className="sbtn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up">↑</button>
                <button type="button" className="sbtn" onClick={() => move(i, i + 1)} disabled={i === rows.length - 1} aria-label="Move down">↓</button>
                <button
                  type="button"
                  className="sbtn danger"
                  onClick={() => {
                    if (confirm(`Remove this ${cfg.noun}? It is deleted when you save.`)) {
                      setRows((cur) => cur.filter((x) => x._k !== r._k));
                      setDirty(true);
                      setMsg({});
                    }
                  }}
                >
                  Remove
                </button>
              </span>
            </div>
            <div className="agrid">
              {cfg.fields.map((f) => (
                <div key={f.key} className={f.type === "text" && (f.max ?? 0) <= 80 ? "" : "full"}>
                  <Input f={f} value={r[f.key]} onChange={(v) => edit(r._k, f.key, v)} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="form-foot" style={{ marginTop: 20 }}>
        <button type="button" className="btn btn-ghost" onClick={() => { setRows((c) => [...c, blank(table)]); setDirty(true); }}>
          + Add {cfg.noun}
        </button>
        <button type="button" className="btn btn-dark" disabled={pending || !dirty} onClick={save}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        {msg.error && <span className="form-err" role="alert">{msg.error}</span>}
        {msg.ok && <span className="form-ok" role="status">Saved ✓</span>}
        {dirty && !pending && !msg.error && <span className="sub">Unsaved changes</span>}
      </div>
    </div>
  );
}
