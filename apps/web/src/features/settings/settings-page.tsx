"use client";

import { useSession } from "../session/session-provider";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function SettingsPage() {
  const { logout } = useSession();
  const { enterprises, profiles } = useAdmin();

  return (
    <section className="space-y-6">
      <AdminPageState />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Estrutura empresarial</h2>
        <div className="mt-4 space-y-3">{enterprises.map((organization) => <article key={organization.id} className="rounded-xl border p-4"><p className="font-semibold">Organização: {organization.name}</p>{organization.companies.map((company) => <div key={company.id} className="mt-2 text-sm text-slate-600"><p>Empresa: {company.name}</p>{company.establishments.map((establishment) => <p key={establishment.id} className="text-xs">Estabelecimento: {establishment.name}</p>)}</div>)}</article>)}</div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Perfis empresariais</h2>
        <div className="mt-4 space-y-2">{profiles.map((profile) => <article key={profile.id} className="rounded-xl border p-3 text-sm">{profile.qualificationCode} · {profile.taxSystemCode} · {profile.validFrom.slice(0, 10)}{profile.validTo ? ` até ${profile.validTo.slice(0, 10)}` : " em aberto"}</article>)}</div>
      </section>
      <button type="button" onClick={logout} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold">Encerrar sessão</button>
    </section>
  );
}
