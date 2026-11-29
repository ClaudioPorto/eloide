"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";

export type DataColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  searchable?: (row: T) => string;
  align?: "left" | "right";
};

export function DataTable<T extends { id: string }>({
  title,
  description,
  rows,
  columns,
  pageSize = 8,
  filter,
  actions,
  emptyMessage = "Nenhum registro encontrado.",
}: {
  title: string;
  description?: string;
  rows: T[];
  columns: Array<DataColumn<T>>;
  pageSize?: number;
  filter?: ReactNode;
  actions?: (row: T) => ReactNode;
  emptyMessage?: string;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    if (!term) return rows;
    return rows.filter((row) =>
      columns.some((column) =>
        (column.searchable?.(row) ?? "").toLocaleLowerCase("pt-BR").includes(term),
      ),
    );
  }, [columns, rows, search]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-semibold text-slate-950">{title}</h2>
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {filter}
          <input
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            placeholder="Pesquisar..."
            aria-label={`Pesquisar em ${title}`}
            className="min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm sm:w-56"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className={`px-5 py-3 font-semibold ${column.align === "right" ? "text-right" : ""}`}>{column.header}</th>
              ))}
              {actions && <th className="px-5 py-3 text-right font-semibold">Ações</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {columns.map((column) => (
                  <td key={column.key} className={`px-5 py-3.5 ${column.align === "right" ? "text-right" : ""}`}>{column.render(row)}</td>
                ))}
                {actions && <td className="px-5 py-3.5 text-right">{actions(row)}</td>}
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="px-5 py-12 text-center text-slate-500">{emptyMessage}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>{filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} de {filtered.length}</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-9 rounded-lg border border-slate-300 px-3 font-semibold disabled:opacity-40">Anterior</button>
          <span>Página {currentPage} de {pages}</span>
          <button type="button" disabled={currentPage >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))} className="min-h-9 rounded-lg border border-slate-300 px-3 font-semibold disabled:opacity-40">Próxima</button>
        </div>
      </div>
    </section>
  );
}
