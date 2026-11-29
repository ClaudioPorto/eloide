"use client";

import { DataTable } from "../../components/ui/data-table";
import { ModuleHeader } from "../../components/admin/module-header";
import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import { useMemo, useState } from "react";

export function ObligationsPage() {
  const { session } = useSession();
  const { complianceItems, period, request, refresh, setError } = useAdmin();
  const [type, setType] = useState<"ALL" | "DAS_MONTHLY" | "ANNUAL_DECLARATION">("ALL");
  const rows = useMemo(() => complianceItems.filter((item) => type === "ALL" || item.type === type), [complianceItems, type]);

  async function complete(id: string) {
    if (!session) return;
    if (!window.confirm("Marcar esta obrigação como concluída?")) return;
    try {
      await request(`/fiscal/companies/${session.companyId}/compliance-items/${id}/complete`, { method: "PATCH", body: JSON.stringify({ completedOn: period.to, completionNote: "Concluído pelo painel web" }) });
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao concluir obrigação."); }
  }

  return (
    <section>
      <ModuleHeader title="Obrigações fiscais" description="DAS e apoio à declaração anual em aberto." />
      <AdminPageState />
      <DataTable
        title="Obrigações"
        rows={rows}
        filter={<select value={type} onChange={(event) => setType(event.target.value as typeof type)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm" aria-label="Tipo"><option value="ALL">Todas</option><option value="DAS_MONTHLY">DAS</option><option value="ANNUAL_DECLARATION">Declaração anual</option></select>}
        columns={[
          { key: "type", header: "Obrigação", searchable: (row) => row.type, render: (row) => row.type === "DAS_MONTHLY" ? "DAS mensal" : "Declaração anual" },
          { key: "due", header: "Vencimento", searchable: (row) => row.dueOn, render: (row) => row.dueOn.slice(0, 10) },
          { key: "status", header: "Situação", render: (row) => row.isOverdue ? <span className="font-semibold text-red-700">Em atraso</span> : "Aberta" },
          { key: "description", header: "Descrição", searchable: (row) => row.description ?? "", render: (row) => row.description || "—" },
        ]}
        actions={(row) => <button type="button" onClick={() => void complete(row.id)} className="text-xs font-semibold text-emerald-700">Concluir</button>}
      />
    </section>
  );
}
