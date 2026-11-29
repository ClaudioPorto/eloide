"use client";

import Link from "next/link";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";
import { Card } from "../../components/ui/form-controls";

export function SettingsPage() {
  const { enterprises, profiles } = useAdmin();
  const companies = enterprises.flatMap((organization) => organization.companies);
  const establishments = companies.flatMap((company) => company.establishments);
  return (
    <section className="space-y-6">
      <AdminPageState />
      <div><h2 className="text-xl font-semibold">Dashboard de configuração</h2><p className="mt-1 text-sm text-slate-500">Estrutura organizacional e perfis temporais.</p></div>
      <div className="grid gap-4 sm:grid-cols-3"><Card label="Organizações" value={String(enterprises.length)} /><Card label="Empresas" value={String(companies.length)} /><Card label="Estabelecimentos" value={String(establishments.length)} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/configuracao/estrutura" className="rounded-2xl border bg-white p-5 shadow-sm"><p className="font-semibold">Estrutura empresarial</p><p className="mt-2 text-sm text-slate-500">{enterprises.length} organizações e {profiles.length} perfis.</p></Link>
        <Link href="/configuracao/perfis" className="rounded-2xl border bg-white p-5 shadow-sm"><p className="font-semibold">Perfis temporais</p><p className="mt-2 text-sm text-slate-500">Histórico de enquadramento, regime e sistemática.</p></Link>
      </div>
    </section>
  );
}
