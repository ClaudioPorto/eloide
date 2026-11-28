"use client";

import type { FormEvent } from "react";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import { FieldCompact } from "../../components/ui/form-controls";

export function BillingPage() {
  const { session } = useSession();
  const { subscriptions, capabilities, period, request, refresh, setError } = useAdmin();

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await request("/billing/tenant/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          startsAt: form.get("startsAt"),
          endsAt: form.get("endsAt") || undefined,
          capabilityCodes: form.getAll("capabilityCode"),
        }),
      });
      formElement.reset();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar assinatura.");
    }
  }

  async function cancel(id: string) {
    if (!window.confirm("Cancelar esta assinatura?")) return;
    try {
      await request(`/billing/tenant/subscriptions/${id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ canceledAt: period.to, reason: "Cancelamento solicitado no painel web" }),
      });
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao cancelar assinatura.");
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <AdminPageState />
      <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Nova assinatura</h2>
        <FieldCompact name="name" label="Nome" />
        <div className="grid grid-cols-2 gap-3"><FieldCompact name="startsAt" label="Início" type="date" defaultValue={period.from} /><FieldCompact name="endsAt" label="Fim" type="date" required={false} /></div>
        <div className="space-y-2 rounded-xl border p-3"><p className="text-xs font-semibold">Capacidades</p>{capabilities.map((item) => <label key={item.code} className="flex gap-2 text-xs"><input type="checkbox" name="capabilityCode" value={item.code} />{item.name}</label>)}</div>
        <button className="min-h-11 w-full rounded-xl bg-slate-950 text-sm font-semibold text-white">Criar assinatura</button>
      </form>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Assinaturas do tenant</h2>
        <div className="mt-4 space-y-3">{subscriptions.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nenhuma assinatura cadastrada.</p>}{subscriptions.map((item) => <article key={item.id} className="rounded-xl border p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.status} · {item.capabilities.map((capability) => capability.capabilityCode).join(", ")}</p></div>{item.status === "ACTIVE" && <button type="button" onClick={() => void cancel(item.id)} className="text-xs font-semibold text-red-700">Cancelar</button>}</div></article>)}</div>
      </section>
    </section>
  );
}
