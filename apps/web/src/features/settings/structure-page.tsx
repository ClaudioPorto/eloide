"use client";

import { DataTable } from "../../components/ui/data-table";
import { ModuleHeader } from "../../components/admin/module-header";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

type StructureRow = {
  id: string;
  organization: string;
  company: string;
  establishment: string;
};

export function StructurePage() {
  const { enterprises } = useAdmin();
  const rows = enterprises.flatMap((organization) =>
    organization.companies.flatMap((company) =>
      company.establishments.map((establishment): StructureRow => ({
        id: establishment.id,
        organization: organization.name,
        company: company.name,
        establishment: establishment.name,
      })),
    ),
  );
  return (
    <section>
      <ModuleHeader title="Estrutura empresarial" description="Tenant, organização, empresa e estabelecimento mantidos separadamente." />
      <AdminPageState />
      <DataTable
        title="Estabelecimentos autorizados"
        rows={rows}
        columns={[
          { key: "organization", header: "Organização", searchable: (row) => row.organization, render: (row) => row.organization },
          { key: "company", header: "Empresa", searchable: (row) => row.company, render: (row) => row.company },
          { key: "establishment", header: "Estabelecimento", searchable: (row) => row.establishment, render: (row) => row.establishment },
        ]}
        actions={() => <span className="text-xs text-slate-400">Escopo protegido</span>}
      />
      <p className="mt-4 text-xs text-slate-500">A criação inicial ocorre no onboarding. Novas unidades empresariais dependem do fluxo de autorização e provisionamento do tenant.</p>
    </section>
  );
}
