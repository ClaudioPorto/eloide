"use client";

import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function FiscalPage() {
  const { session } = useSession();
  const { fiscalAlert, complianceItems, period, request, refresh, setError } = useAdmin();

  async function complete(id: string) {
    if (!session) return;
    try {
      await request(`/fiscal/companies/${session.companyId}/compliance-items/${id}/complete`, {
        method: "PATCH",
        body: JSON.stringify({
          completedOn: period.to,
          completionNote: "Concluído pelo painel web",
        }),
      });
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao concluir obrigação.");
    }
  }

  return (
    <section className="space-y-6">
      <AdminPageState />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-950">Limite MEI</h2>
        {!fiscalAlert ? <p className="mt-4 text-sm text-slate-500">Regra fiscal indisponível.</p> : (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p>Status: <strong>{fiscalAlert.status === "EXCEEDED" ? "Excedido" : fiscalAlert.status === "WARNING" ? "Alerta" : fiscalAlert.status === "OK" ? "OK" : "Sem regra"}</strong></p>
            <p className="mt-1 text-slate-500">Receita: {fiscalAlert.applicableRevenue} · Limite proporcional: {fiscalAlert.proportionalLimit}</p>
          </div>
        )}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-950">Obrigações em aberto</h2>
        <div className="mt-4 space-y-3">
          {complianceItems.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nenhuma obrigação aberta.</p>}
          {complianceItems.map((item) => (
            <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-semibold">{item.type === "DAS_MONTHLY" ? "DAS mensal" : "Declaração anual"}</p><p className="mt-1 text-xs text-slate-500">Vencimento: {item.dueOn.slice(0, 10)}{item.isOverdue ? " · Em atraso" : ""}</p>{item.description && <p className="mt-1 text-xs">{item.description}</p>}</div>
              <button type="button" onClick={() => void complete(item.id)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold">Marcar concluída</button>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
