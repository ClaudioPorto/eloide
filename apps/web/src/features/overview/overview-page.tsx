"use client";

import type { FormEvent } from "react";
import { Card } from "../../components/ui/form-controls";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function OverviewPage() {
  const { summary, period, setPeriod, refresh } = useAdmin();

  function updatePeriod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPeriod({
      from: String(data.get("from")),
      to: String(data.get("to")),
    });
  }

  return (
    <section className="space-y-6">
      <AdminPageState />
      <form onSubmit={updatePeriod} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-semibold text-slate-700">Data inicial
            <input name="from" type="date" defaultValue={period.from} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
          </label>
          <label className="flex-1 text-xs font-semibold text-slate-700">Data final
            <input name="to" type="date" defaultValue={period.to} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
          </label>
          <button type="submit" className="min-h-11 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white">Aplicar período</button>
          <button type="button" onClick={() => void refresh()} className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold">Atualizar</button>
        </div>
      </form>
      {summary && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card label="Entradas liquidadas" value={summary.cashFlow.incomeSettled} />
            <Card label="Saídas liquidadas" value={summary.cashFlow.expenseSettled} />
            <Card label="Saldo líquido" value={summary.cashFlow.netSettled} />
            <Card label="Obrigações abertas" value={String(summary.openObligationsCount)} />
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Últimos lançamentos</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {summary.recentEntries.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nenhum lançamento recente.</p>}
              {summary.recentEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between py-3 text-sm">
                  <div><p className="font-medium">{entry.description || "Sem descrição"}</p><p className="text-xs text-slate-500">{entry.occurredOn.slice(0, 10)}</p></div>
                  <span className={`font-semibold ${entry.direction === "INCOME" ? "text-emerald-700" : "text-red-700"}`}>{entry.direction === "INCOME" ? "+" : "-"}{entry.amount}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
