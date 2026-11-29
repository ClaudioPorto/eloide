"use client";

import { DataTable } from "../../components/ui/data-table";
import { ModuleHeader } from "../../components/admin/module-header";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

type LimitRow = {
  id: string;
  status: string;
  applicableRevenue: string;
  proportionalLimit: string;
  warningThresholdAmount: string;
  exceededBy: string;
};

export function LimitPage() {
  const { fiscalAlert } = useAdmin();
  const rows: LimitRow[] = fiscalAlert ? [{ id: "current", ...fiscalAlert }] : [];
  return (
    <section>
      <ModuleHeader title="Limite MEI" description="Consulta da regra fiscal vigente, sem desenquadramento automático." />
      <AdminPageState />
      <DataTable
        title="Regra aplicada ao período"
        rows={rows}
        columns={[
          { key: "status", header: "Status", searchable: (row) => row.status, render: (row) => row.status },
          { key: "revenue", header: "Receita", render: (row) => row.applicableRevenue },
          { key: "limit", header: "Limite proporcional", render: (row) => row.proportionalLimit },
          { key: "warning", header: "Faixa de alerta", render: (row) => row.warningThresholdAmount },
          { key: "exceeded", header: "Excesso", render: (row) => row.exceededBy },
        ]}
      />
      <p className="mt-4 text-xs text-slate-500">Alertas são informativos e não transmitem declarações nem realizam desenquadramento.</p>
    </section>
  );
}
