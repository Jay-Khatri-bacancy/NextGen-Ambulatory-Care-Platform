"use client";

import { useMemo, useState } from "react";

type Align = "left" | "center" | "right";

type TableColumn = {
  key: string;
  label: string;
  align?: Align;
};

type TableRow = {
  id: string;
  [key: string]: string | number;
};

type AdvancedDataTableProps = {
  title: string;
  description?: string;
  columns: TableColumn[];
  rows: TableRow[];
  pageSize?: number;
};

function cmp(a: string | number, b: string | number, dir: "asc" | "desc") {
  const av = typeof a === "number" ? a : String(a).toLowerCase();
  const bv = typeof b === "number" ? b : String(b).toLowerCase();
  if (av < bv) return dir === "asc" ? -1 : 1;
  if (av > bv) return dir === "asc" ? 1 : -1;
  return 0;
}

export default function AdvancedDataTable({
  title,
  description,
  columns,
  rows,
  pageSize = 8,
}: AdvancedDataTableProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState(columns[0]?.key ?? "id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => String(row[col.key] ?? "").toLowerCase().includes(q)),
    );
  }, [columns, query, rows]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => cmp(a[sortKey] ?? "", b[sortKey] ?? "", sortDir));
  }, [filtered, sortDir, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const onSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir("asc");
  };

  return (
    <section className="section-card section-pad table-panel-enter">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {description ? <p className="text-sm text-slate-600">{description}</p> : null}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search records..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100 sm:w-64"
          aria-label={`Search ${title}`}
        />
      </div>

      <div className="table-wrap mt-3">
        <table className="data-table" aria-label={title}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`align-${col.align ?? "left"}`}>
                  <button type="button" className="table-sort" onClick={() => onSort(col.key)}>
                    {col.label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((row) => (
                <tr key={row.id}>
                  {columns.map((col) => (
                    <td key={`${row.id}-${col.key}`} className={`align-${col.align ?? "left"}`}>
                      {String(row[col.key] ?? "-")}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center text-slate-500">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <p className="text-slate-600">Page {currentPage} of {totalPages}</p>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
          <button type="button" className="btn-secondary" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
        </div>
      </div>
    </section>
  );
}
