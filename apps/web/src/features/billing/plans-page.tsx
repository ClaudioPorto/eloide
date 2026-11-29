"use client";

import type { FormEvent } from "react";
import { DataTable } from "../../components/ui/data-table";
import { ModuleHeader } from "../../components/admin/module-header";
import { FieldCompact } from "../../components/ui/form-controls";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import { useState } from "react";

export function PlansPage() {
  const { subscriptions, capabilities, period, request, refresh, setError } = useAdmin();
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "CANCELED" | "EXPIRED">("ALL");
  const rows = subscriptions.filter((item) => status === "ALL" || item.status === status);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    try {
      await request("/billing/tenant/subscriptions", { method: "POST", body: JSON.stringify({ name: form.get("name"), startsAt: form.get("startsAt"), endsAt: form.get("endsAt") || undefined, capabilityCodes: form.getAll("capabilityCode") }) });
      element.reset();
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao criar assinatura."); }
  }

  async function cancel(id: string) {
    if (!window.confirm("Cancelar esta assinatura e revogar seus direitos?")) return;
    try {
      await request(`/billing/tenant/subscriptions/${id}/cancel`, { method: "PATCH", body: JSON.stringify({ canceledAt: period.to, reason: "Cancelamento solicitado no painel web" }) });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao cancelar assinatura."); }
  }

  return (
    <section>
      <ModuleHeader title="Planos e assinaturas" description="Cadastro e cancelamento controlado dos direitos do tenant." />
      <AdminPageState />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <DataTable
          title="Assinaturas"
          rows={rows}
          filter={<select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm" aria-label="Situação"><option value="ALL">Todas</option><option value="ACTIVE">Ativas</option><option value="CANCELED">Canceladas</option><option value="EXPIRED">Expiradas</option></select>}
          columns={[
            { key: "name", header: "Nome", searchable: (row) => row.name, render: (row) => <span className="font-medium">{row.name}</span> },
            { key: "status", header: "Situação", searchable: (row) => row.status, render: (row) => row.status },
            { key: "starts", header: "Início", render: (row) => row.startsAt.slice(0, 10) },
            { key: "ends", header: "Fim", render: (row) => row.endsAt?.slice(0, 10) ?? "—" },
            { key: "caps", header: "Capacidades", searchable: (row) => row.capabilities.map((item) => item.capabilityCode).join(" "), render: (row) => row.capabilities.length },
          ]}
          actions={(row) => row.status === "ACTIVE" ? <button type="button" onClick={() => void cancel(row.id)} className="text-xs font-semibold text-red-700">Cancelar</button> : <span className="text-xs text-slate-400">Histórico</span>}
        />
        <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Cadastrar assinatura</h3>
          <FieldCompact name="name" label="Nome" />
          <FieldCompact name="startsAt" label="Início" type="date" defaultValue={period.from} />
          <FieldCompact name="endsAt" label="Fim" type="date" required={false} />
          <div className="space-y-2 rounded-xl border p-3"><p className="text-xs font-semibold">Capacidades</p>{capabilities.map((item) => <label key={item.code} className="flex gap-2 text-xs"><input type="checkbox" name="capabilityCode" value={item.code} />{item.name}</label>)}</div>
          <button className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white">Cadastrar</button>
        </form>
      </div>
    </section>
  );
}
