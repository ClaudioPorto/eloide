"use client";

import Link from "next/link";
import { Card } from "../../components/ui/form-controls";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function BillingPage() {
  const { subscriptions, capabilities } = useAdmin();
  return (
    <section className="space-y-6">
      <AdminPageState />
      <div><h2 className="text-xl font-semibold">Dashboard de assinatura</h2><p className="mt-1 text-sm text-slate-500">Direitos contratuais e capacidades do tenant.</p></div>
      <div className="grid gap-4 sm:grid-cols-3"><Card label="Assinaturas" value={String(subscriptions.length)} /><Card label="Ativas" value={String(subscriptions.filter((item) => item.status === "ACTIVE").length)} /><Card label="Capacidades disponíveis" value={String(capabilities.length)} /></div>
      <Link href="/assinatura/planos" className="block rounded-2xl border bg-white p-5 shadow-sm"><p className="font-semibold">Planos e assinaturas</p><p className="mt-2 text-sm text-slate-500">Cadastrar e cancelar assinaturas com revogação de acesso.</p><p className="mt-4 text-xs font-semibold text-emerald-700">Abrir módulo →</p></Link>
    </section>
  );
}
