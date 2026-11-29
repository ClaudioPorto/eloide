"use client";

import Link from "next/link";
import { DataTable } from "../../components/ui/data-table";
import { ModuleHeader } from "../../components/admin/module-header";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function ProfilesPage() {
  const { profiles } = useAdmin();
  return (
    <section>
      <ModuleHeader title="Perfis empresariais" description="Histórico temporal de enquadramento, regime e sistemática.">
        <Link href="/onboarding" className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold">Novo período</Link>
      </ModuleHeader>
      <AdminPageState />
      <DataTable
        title="Perfis cadastrados"
        rows={profiles}
        columns={[
          { key: "qualification", header: "Enquadramento", searchable: (row) => row.qualificationCode, render: (row) => row.qualificationCode },
          { key: "nature", header: "Natureza", searchable: (row) => row.legalNatureCode, render: (row) => row.legalNatureCode },
          { key: "regime", header: "Regime", searchable: (row) => row.taxRegimeCode, render: (row) => row.taxRegimeCode },
          { key: "system", header: "Sistemática", searchable: (row) => row.taxSystemCode, render: (row) => row.taxSystemCode },
          { key: "valid", header: "Vigência", render: (row) => `${row.validFrom.slice(0, 10)} ${row.validTo ? `a ${row.validTo.slice(0, 10)}` : "em aberto"}` },
        ]}
        actions={() => <span className="text-xs text-slate-400">Imutável</span>}
      />
    </section>
  );
}
