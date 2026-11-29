"use client";

import Link from "next/link";
import { Card } from "../../components/ui/form-controls";
import { useAdmin } from "../admin/admin-provider";
import { AdminPageState } from "../admin/admin-page-state";

export function FiscalPage() {
  const { fiscalAlert, complianceItems } = useAdmin();
  return (
    <section className="space-y-6">
      <AdminPageState />
      <div><h2 className="text-xl font-semibold">Dashboard fiscal</h2><p className="mt-1 text-sm text-slate-500">Acompanhamento MEI, limites e obrigações.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="Status do limite" value={fiscalAlert?.status ?? "Sem regra"} />
        <Card label="Obrigações abertas" value={String(complianceItems.length)} />
        <Card label="Em atraso" value={String(complianceItems.filter((item) => item.isOverdue).length)} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/fiscal/limite" className="rounded-2xl border bg-white p-5 shadow-sm"><p className="font-semibold">Limite MEI</p><p className="mt-2 text-sm text-slate-500">Receita aplicada, limite proporcional e alertas.</p></Link>
        <Link href="/fiscal/obrigacoes" className="rounded-2xl border bg-white p-5 shadow-sm"><p className="font-semibold">Obrigações</p><p className="mt-2 text-sm text-slate-500">DAS, declaração anual e concluídas.</p></Link>
      </div>
    </section>
  );
}
