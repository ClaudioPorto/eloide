"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { DataTable } from "../../components/ui/data-table";
import { FieldCompact } from "../../components/ui/form-controls";
import { ModuleHeader } from "../../components/admin/module-header";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import type { FinancialCategory } from "../../domain/types";

export function CategoriesPage() {
  const { session } = useSession();
  const { categories, request, refresh, setError } = useAdmin();
  const [direction, setDirection] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const rows = useMemo(() => categories.filter((item) => direction === "ALL" || item.direction === direction), [categories, direction]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    try {
      await request(`/financial/companies/${session.companyId}/categories`, { method: "POST", body: JSON.stringify({ name: form.get("name"), direction: form.get("direction") }) });
      element.reset();
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao criar categoria."); }
  }

  async function edit(row: FinancialCategory) {
    if (!session) return;
    const name = window.prompt("Nome da categoria", row.name)?.trim();
    const nextDirection = window.prompt("Direção: INCOME ou EXPENSE", row.direction)?.trim().toUpperCase();
    if (!name || !nextDirection) return;
    try {
      await request(`/financial/companies/${session.companyId}/categories/${row.id}`, { method: "PATCH", body: JSON.stringify({ name, direction: nextDirection }) });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao editar categoria."); }
  }

  async function archive(id: string) {
    if (!session || !window.confirm("Arquivar esta categoria? O histórico será preservado.")) return;
    try {
      await request(`/financial/companies/${session.companyId}/categories/${id}/archive`, { method: "PATCH" });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao arquivar categoria."); }
  }

  return (
    <section>
      <ModuleHeader title="Categorias financeiras" description="Classificação de receitas e despesas." />
      <AdminPageState />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <DataTable
          title="Categorias"
          description={`${rows.length} registros no filtro atual`}
          rows={rows}
          filter={<select value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm" aria-label="Direção"><option value="ALL">Todas</option><option value="INCOME">Entradas</option><option value="EXPENSE">Saídas</option></select>}
          columns={[
            { key: "name", header: "Nome", searchable: (row) => row.name, render: (row) => <span className="font-medium">{row.name}</span> },
            { key: "direction", header: "Direção", searchable: (row) => row.direction, render: (row) => row.direction === "INCOME" ? "Entrada" : "Saída" },
            { key: "status", header: "Situação", render: (row) => row.archivedAt ? "Arquivada" : "Ativa" },
          ]}
          actions={(row) => !row.archivedAt ? <div className="flex justify-end gap-3"><button type="button" onClick={() => void edit(row)} className="text-xs font-semibold">Editar</button><button type="button" onClick={() => void archive(row.id)} className="text-xs font-semibold text-red-700">Arquivar</button></div> : <span className="text-xs text-slate-400">Histórico preservado</span>}
        />
        <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Cadastrar categoria</h3>
          <FieldCompact name="name" label="Nome" />
          <label className="block text-xs font-semibold text-slate-700">Direção<select name="direction" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"><option value="INCOME">Entrada</option><option value="EXPENSE">Saída</option></select></label>
          <button className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white">Cadastrar</button>
        </form>
      </div>
    </section>
  );
}
