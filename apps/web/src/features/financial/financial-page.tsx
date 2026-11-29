"use client";

import Link from "next/link";
import { AdminPageState } from "../admin/admin-page-state";
import { useAdmin } from "../admin/admin-provider";
import { Card } from "../../components/ui/form-controls";

export function FinancialPage() {
  const { summary, accounts, categories, entries } = useAdmin();
  return (
    <section className="space-y-6">
      <AdminPageState />
      <div>
        <h2 className="text-xl font-semibold text-slate-950">Dashboard financeiro</h2>
        <p className="mt-1 text-sm text-slate-500">Caixa, lançamentos e cadastros auxiliares.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card label="Saldo líquido" value={summary?.cashFlow.netSettled ?? "—"} />
        <Card label="Lançamentos" value={String(entries.length)} />
        <Card label="Contas ativas" value={String(accounts.filter((item) => !item.archivedAt).length)} />
        <Card label="Categorias ativas" value={String(categories.filter((item) => !item.archivedAt).length)} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["/financeiro/lancamentos", "Lançamentos", "Registrar e corrigir movimentações."],
          ["/financeiro/contas", "Contas", "Gerenciar caixas, bancos e cartões."],
          ["/financeiro/categorias", "Categorias", "Organizar entradas e saídas."],
        ].map(([href, title, text]) => (
          <Link key={href} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-300">
            <p className="font-semibold text-slate-950">{title}</p>
            <p className="mt-2 text-sm text-slate-500">{text}</p>
            <p className="mt-4 text-xs font-semibold text-emerald-700">Abrir módulo →</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
