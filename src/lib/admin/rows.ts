/** Editable lists (one DB table each). Shared by the editor UI and the server action that validates saves. */
export type FieldType = "text" | "textarea" | "number" | "lines" | "bool";
export type Field = { key: string; label: string; type: FieldType; placeholder?: string; max?: number; required?: boolean };
export type RowTable = "packages" | "addons" | "faqs" | "testimonials";
export type RowConfig = { table: RowTable; noun: string; fields: Field[]; titleKey: string };

export const ROW_TABLES: Record<RowTable, RowConfig> = {
  packages: {
    table: "packages",
    noun: "package",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", placeholder: "Heritage", max: 60, required: true },
      { key: "for_label", label: "Who it's for", type: "text", placeholder: "Full wedding day", max: 80 },
      { key: "price", label: "Starting price (₱)", type: "number", placeholder: "65000" },
      { key: "features", label: "What's included (one per line)", type: "lines", max: 200 },
      { key: "cta_label", label: "Button text", type: "text", placeholder: "Book Heritage", max: 40 },
      { key: "featured", label: "Highlight as “Most chosen”", type: "bool" },
    ],
  },
  addons: {
    table: "addons",
    noun: "add-on",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", placeholder: "Film & 8mm", max: 60, required: true },
      { key: "description", label: "Short description", type: "text", max: 200 },
    ],
  },
  faqs: {
    table: "faqs",
    noun: "question",
    titleKey: "question",
    fields: [
      { key: "question", label: "Question", type: "text", max: 200, required: true },
      { key: "answer", label: "Answer", type: "textarea", max: 1500 },
    ],
  },
  testimonials: {
    table: "testimonials",
    noun: "testimonial",
    titleKey: "names",
    fields: [
      { key: "quote", label: "Quote", type: "textarea", max: 800, required: true },
      { key: "names", label: "Names", type: "text", placeholder: "Camille & Mateo", max: 80 },
      { key: "context", label: "Context", type: "text", placeholder: "Wedding · Talisay", max: 80 },
      { key: "published", label: "Show on website", type: "bool" },
    ],
  },
};

export type RowValue = string | number | boolean | string[];
export type RowData = { id?: string } & Record<string, RowValue>;

/** Turn whatever the form sent into clean values for one row, or an error message. */
export function cleanRow(cfg: RowConfig, raw: Record<string, unknown>): { values: Record<string, RowValue> } | { error: string } {
  const values: Record<string, RowValue> = {};
  for (const f of cfg.fields) {
    const v = raw[f.key];
    if (f.type === "bool") values[f.key] = Boolean(v);
    else if (f.type === "number") {
      const n = Math.round(Number(v));
      if (!Number.isFinite(n) || n < 0 || n > 100_000_000) return { error: `${f.label}: enter a number.` };
      values[f.key] = n;
    } else if (f.type === "lines") {
      const lines = (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((l) => String(l).trim()).filter(Boolean);
      if (lines.length > 30 || lines.some((l) => l.length > (f.max ?? 200))) return { error: `${f.label}: too long.` };
      values[f.key] = lines;
    } else {
      const s = String(v ?? "").trim();
      if (f.required && !s) return { error: `${f.label} can't be empty.` };
      if (s.length > (f.max ?? 500)) return { error: `${f.label} is too long.` };
      values[f.key] = s;
    }
  }
  return { values };
}
