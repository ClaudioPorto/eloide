"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { DataTable } from "../../components/ui/data-table";
import { FieldCompact } from "../../components/ui/form-controls";
import { ModuleHeader } from "../../components/admin/module-header";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import type { FinancialAccount } from "../../domain/types";

export function AccountsPage() {
  const { session } = useSession();
  const { accounts, request, refresh, setError } = useAdmin();
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "ARCHIVED">("ACTIVE");
  const rows = useMemo(() => accounts.filter((item) => status === "ALL" || (status === "ARCHIVED" ? item.archivedAt : !item.archivedAt)), [accounts, status]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    try {
      await request(`/financial/companies/${session.companyId}/accounts`, {
        method: "POST",
        body: JSON.stringify({ name: form.get("name"), type: form.get("type") }),
      });
      element.reset();
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao criar conta."); }
  }

  async function edit(row: FinancialAccount) {
    if (!session) return;
    const name = window.prompt("Nome da conta", row.name)?.trim();
    const type = window.prompt("Tipo: CASH, BANK, CARD ou OTHER", row.type)?.trim().toUpperCase();
    if (!name || !type) return;
    try {
      await request(`/financial/companies/${session.companyId}/accounts/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, type }),
      });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao editar conta."); }
  }

  async function archive(id: string) {
    if (!session || !window.confirm("Arquivar esta conta? O histórico será preservado.")) return;
    try {
      await request(`/financial/companies/${session.companyId}/accounts/${id}/archive`, { method: "PATCH" });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao arquivar conta."); }
  }

  return (
    <section>
      <ModuleHeader title="Contas financeiras" description="Contas usadas nos lançamentos e baixas." />
      <AdminPageState />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <DataTable
          title="Contas"
          description={`${rows.length} registros no filtro atual`}
          rows={rows}
          filter={<select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm" aria-label="Situação"><option value="ACTIVE">Ativas</option><option value="ARCHIVED">Arquivadas</option><option value="ALL">Todas</option></select>}
          columns={[
            { key: "name", header: "Nome", searchable: (row) => row.name, render: (row) => <span className="font-medium">{row.name}</span> },
            { key: "type", header: "Tipo", searchable: (row) => row.type, render: (row) => row.type },
            { key: "status", header: "Situação", render: (row) => row.archivedAt ? "Arquivada" : "Ativa" },
          ]}
          actions={(row) => !row.archivedAt ? <div className="flex justify-end gap-3"><button type="button" onClick={() => void edit(row)} className="text-xs font-semibold">Editar</button><button type="button" onClick={() => void archive(row.id)} className="text-xs font-semibold text-red-700">Arquivar</button></div> : <span className="text-xs text-slate-400">Histórico preservado</span>}
        />
        <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Cadastrar conta</h3>
          <FieldCompact name="name" label="Nome" />
          <label className="block text-xs font-semibold text-slate-700">Tipo<select name="type" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"><option value="BANK">Banco</option><option value="CASH">Caixa</option><option value="CARD">Cartão</option><option value="OTHER">Outro</option></select></label>
          <button className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white">Cadastrar</button>
        </form>
      </div>
    </section>
  );
}
