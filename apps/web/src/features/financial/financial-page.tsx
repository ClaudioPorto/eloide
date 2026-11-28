"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import { FieldCompact } from "../../components/ui/form-controls";

export function FinancialPage() {
  const { session } = useSession();
  const {
    accounts, categories, entries, period, entriesDirection, setEntriesDirection,
    request, refresh, setError,
  } = useAdmin();
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");

  async function submitEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await request(`/mobile/companies/${session.companyId}/quick-entry`, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form)),
      });
      formElement.reset();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar lançamento.");
    }
  }

  async function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await request(`/financial/companies/${session.companyId}/accounts`, {
        method: "POST",
        body: JSON.stringify({ name: form.get("accountName"), type: form.get("accountType") }),
      });
      formElement.reset();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar conta.");
    }
  }

  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await request(`/financial/companies/${session.companyId}/categories`, {
        method: "POST",
        body: JSON.stringify({ name: form.get("categoryName"), direction: form.get("categoryDirection") }),
      });
      formElement.reset();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar categoria.");
    }
  }

  async function archive(kind: "accounts" | "categories", id: string) {
    if (!session || !window.confirm("Arquivar este registro? O histórico será preservado.")) return;
    try {
      await request(`/financial/companies/${session.companyId}/${kind}/${id}/archive`, { method: "PATCH" });
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao arquivar registro.");
    }
  }

  async function edit(
    kind: "accounts" | "categories",
    id: string,
    currentName: string,
    currentValue: string,
  ) {
    if (!session) return;
    const name = window.prompt("Novo nome", currentName)?.trim();
    if (!name) return;
    const value = window.prompt(
      kind === "accounts" ? "Tipo (CASH, BANK, CARD ou OTHER)" : "Direção (INCOME ou EXPENSE)",
      currentValue,
    )?.trim().toUpperCase();
    if (!value) return;
    try {
      await request(`/financial/companies/${session.companyId}/${kind}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(
          kind === "accounts"
            ? { name, type: value }
            : { name, direction: value },
        ),
      });
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao editar registro.");
    }
  }

  return (
    <section className="space-y-6">
      <AdminPageState />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
              <div><h2 className="font-semibold">Lançamentos</h2><p className="text-xs text-slate-500">{entries.length} registros</p></div>
              <select aria-label="Direção" value={entriesDirection} onChange={(event) => setEntriesDirection(event.target.value as typeof entriesDirection)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm">
                <option value="ALL">Todos</option><option value="INCOME">Entradas</option><option value="EXPENSE">Saídas</option>
              </select>
            </div>
            {entries.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">Nenhum lançamento no período.</p> : (
              <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Descrição</th><th className="px-5 py-3">Data</th><th className="px-5 py-3 text-right">Valor</th></tr></thead><tbody className="divide-y">
                {entries.map((entry) => <tr key={entry.id}><td className="px-5 py-3.5">{entry.description || "Sem descrição"}</td><td className="px-5 py-3.5 text-slate-500">{entry.occurredOn.slice(0, 10)}</td><td className={`px-5 py-3.5 text-right font-semibold ${entry.direction === "INCOME" ? "text-emerald-700" : "text-red-700"}`}>{entry.direction === "INCOME" ? "+" : "-"}{entry.amount}</td></tr>)}
              </tbody></table></div>
            )}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div><h2 className="font-semibold">Contas e categorias</h2><p className="text-xs text-slate-500">Registros financeiros da empresa</p></div>
              <label className="text-xs font-semibold"><input type="checkbox" checked={showArchived} onChange={(event) => setShowArchived(event.target.checked)} className="mr-2" />Mostrar arquivados</label>
            </div>
            <input aria-label="Buscar" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome" className="mt-4 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div><h3 className="text-sm font-semibold">Contas</h3><div className="mt-2 space-y-2">{accounts.filter((item) => (showArchived || !item.archivedAt) && item.name.toLowerCase().includes(search.toLowerCase())).map((item) => <div key={item.id} className="flex items-center justify-between rounded-xl border p-3 text-sm"><span>{item.name} <small className="text-slate-500">· {item.type}{item.archivedAt ? " · arquivada" : ""}</small></span>{!item.archivedAt && <div className="flex gap-3"><button type="button" onClick={() => void edit("accounts", item.id, item.name, item.type)} className="text-xs font-semibold">Editar</button><button type="button" onClick={() => void archive("accounts", item.id)} className="text-xs font-semibold text-red-700">Arquivar</button></div>}</div>)}</div></div>
              <div><h3 className="text-sm font-semibold">Categorias</h3><div className="mt-2 space-y-2">{categories.filter((item) => (showArchived || !item.archivedAt) && item.name.toLowerCase().includes(search.toLowerCase())).map((item) => <div key={item.id} className="flex items-center justify-between rounded-xl border p-3 text-sm"><span>{item.name} <small className="text-slate-500">· {item.direction}{item.archivedAt ? " · arquivada" : ""}</small></span>{!item.archivedAt && <div className="flex gap-3"><button type="button" onClick={() => void edit("categories", item.id, item.name, item.direction)} className="text-xs font-semibold">Editar</button><button type="button" onClick={() => void archive("categories", item.id)} className="text-xs font-semibold text-red-700">Arquivar</button></div>}</div>)}</div></div>
            </div>
          </section>
        </div>
        <aside className="space-y-6">
          <form onSubmit={submitEntry} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Novo lançamento</h2>
            <select name="accountId" required className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="">Conta</option>{accounts.filter((item) => !item.archivedAt).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select name="categoryId" required className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="">Categoria</option>{categories.filter((item) => !item.archivedAt).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <div className="grid grid-cols-2 gap-3"><FieldCompact name="amount" label="Valor" /><FieldCompact name="occurredOn" label="Data" type="date" defaultValue={period.to} /></div>
            <FieldCompact name="description" label="Descrição" required={false} />
            <button className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white">Salvar lançamento</button>
          </form>
          <form onSubmit={submitAccount} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Nova conta</h2><FieldCompact name="accountName" label="Nome" />
            <select name="accountType" className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="BANK">Banco</option><option value="CASH">Caixa</option><option value="CARD">Cartão</option><option value="OTHER">Outro</option></select>
            <button className="min-h-11 w-full rounded-xl bg-slate-950 text-sm font-semibold text-white">Adicionar conta</button>
          </form>
          <form onSubmit={submitCategory} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Nova categoria</h2><FieldCompact name="categoryName" label="Nome" />
            <select name="categoryDirection" className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="INCOME">Entrada</option><option value="EXPENSE">Saída</option></select>
            <button className="min-h-11 w-full rounded-xl bg-slate-950 text-sm font-semibold text-white">Adicionar categoria</button>
          </form>
        </aside>
      </div>
    </section>
  );
}
