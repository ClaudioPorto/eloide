"use client";

import type { FormEvent } from "react";
import { DataTable } from "../../components/ui/data-table";
import { FieldCompact } from "../../components/ui/form-controls";
import { ModuleHeader } from "../../components/admin/module-header";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import type { FinancialEntry } from "../../domain/types";

export function EntriesPage() {
  const { session } = useSession();
  const { entries, accounts, categories, period, entriesDirection, setEntriesDirection, request, refresh, setError } = useAdmin();

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const element = event.currentTarget;
    try {
      await request(`/mobile/companies/${session.companyId}/quick-entry`, { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(element))) });
      element.reset();
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao criar lançamento."); }
  }

  async function correct(row: FinancialEntry) {
    if (!session) return;
    const reason = window.prompt("Motivo da correção")?.trim();
    if (!reason) return;
    const amount = window.prompt("Novo valor", row.amount)?.trim();
    const description = window.prompt("Nova descrição", row.description ?? "")?.trim();
    if (!amount) return;
    try {
      await request(`/financial/companies/${session.companyId}/entries/${row.id}/correct`, { method: "PATCH", body: JSON.stringify({ reason, amount, description }) });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao corrigir lançamento."); }
  }

  return (
    <section>
      <ModuleHeader title="Lançamentos" description="Receitas e despesas com correção rastreável." />
      <AdminPageState />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <DataTable
          title="Lançamentos financeiros"
          description={`${entries.length} registros em ${period.from} a ${period.to}`}
          rows={entries}
          filter={<select value={entriesDirection} onChange={(event) => setEntriesDirection(event.target.value as typeof entriesDirection)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm" aria-label="Direção"><option value="ALL">Todos</option><option value="INCOME">Entradas</option><option value="EXPENSE">Saídas</option></select>}
          columns={[
            { key: "description", header: "Descrição", searchable: (row) => row.description ?? "", render: (row) => row.description || "Sem descrição" },
            { key: "date", header: "Data", searchable: (row) => row.occurredOn, render: (row) => row.occurredOn.slice(0, 10) },
            { key: "direction", header: "Direção", searchable: (row) => row.direction, render: (row) => row.direction === "INCOME" ? "Entrada" : "Saída" },
            { key: "amount", header: "Valor", searchable: (row) => row.amount, align: "right", render: (row) => <span className={row.direction === "INCOME" ? "font-semibold text-emerald-700" : "font-semibold text-red-700"}>{row.direction === "INCOME" ? "+" : "-"}{row.amount}</span> },
          ]}
          actions={(row) => <button type="button" onClick={() => void correct(row)} className="text-xs font-semibold">Corrigir</button>}
        />
        <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Cadastrar lançamento</h3>
          <select required name="accountId" className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="">Conta</option>{accounts.filter((item) => !item.archivedAt).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <select required name="categoryId" className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="">Categoria</option>{categories.filter((item) => !item.archivedAt).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <FieldCompact name="amount" label="Valor" />
          <FieldCompact name="occurredOn" label="Data" type="date" defaultValue={period.to} />
          <FieldCompact name="description" label="Descrição" required={false} />
          <button className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white">Cadastrar</button>
          <p className="text-xs text-slate-500">Exclusões destrutivas não são permitidas; alterações geram histórico de correção.</p>
        </form>
      </div>
    </section>
  );
}
