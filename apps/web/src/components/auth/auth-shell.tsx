import type { ReactNode } from "react";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(360px,44%)_minmax(0,1fr)]">
      <aside className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-emerald-500 text-lg font-bold text-slate-950">E</div><div><p className="font-semibold">Eloide MEI</p><p className="text-sm text-slate-400">Gestão simples para sua empresa</p></div></div>
        <div className="max-w-md"><p className="text-3xl font-semibold">Organize suas finanças e obrigações em um só lugar.</p><p className="mt-4 text-sm leading-6 text-slate-400">Caixa, resultado, receita bruta e acompanhamento fiscal em uma visão clara.</p></div>
        <p className="text-xs text-slate-500">Eloide ERP · MEI</p>
      </aside>
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:px-8"><section className="w-full max-w-md"><div className="mb-6"><p className="text-sm font-medium text-emerald-700">Eloide MEI</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">{title}</h1></div>{children}</section></div>
    </main>
  );
}
