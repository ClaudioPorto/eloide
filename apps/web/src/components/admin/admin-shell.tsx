"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useSession } from "../../features/session/session-provider";

const NAVIGATION = [
  { href: "/dashboard", label: "Visão geral" },
  { href: "/financeiro", label: "Financeiro" },
  { href: "/fiscal", label: "Fiscal" },
  { href: "/assinatura", label: "Assinatura" },
  { href: "/configuracao", label: "Configuração" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { logout } = useSession();
  const [open, setOpen] = useState(false);
  const current = NAVIGATION.find((item) => pathname.startsWith(item.href));

  const links = NAVIGATION.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setOpen(false)}
      aria-current={pathname === item.href ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${
        pathname === item.href
          ? "bg-slate-800 text-white"
          : "text-slate-400 hover:bg-slate-900 hover:text-white"
      }`}
    >
      {item.label}
    </Link>
  ));

  return (
    <main className="min-h-screen bg-slate-100">
      <a href="#page-content" className="sr-only fixed left-3 top-3 z-50 rounded-lg bg-white px-3 py-2 text-sm font-semibold focus:not-sr-only">
        Ir para o conteúdo
      </a>
      <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden bg-slate-950 px-4 py-6 lg:flex lg:flex-col">
          <div className="flex items-center gap-3 px-2">
            <div className="grid size-10 place-items-center rounded-xl bg-emerald-500 font-bold text-slate-950">E</div>
            <div><p className="font-semibold text-white">Eloide MEI</p><p className="text-xs text-slate-400">Gestão empresarial</p></div>
          </div>
          <nav className="mt-8 space-y-1" aria-label="Navegação principal">{links}</nav>
          <button type="button" onClick={logout} className="mt-auto min-h-11 rounded-lg border border-slate-700 text-sm font-semibold text-slate-300">Sair da conta</button>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500">Eloide MEI / {current?.label ?? "Painel"}</p>
              <h1 className="truncate text-lg font-semibold text-slate-950">{current?.label ?? "Painel"}</h1>
            </div>
            <div className="flex gap-2 lg:hidden">
              <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold">Menu</button>
              <button type="button" onClick={logout} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold">Sair</button>
            </div>
          </header>
          {open && <nav className="grid grid-cols-2 gap-2 border-b bg-white p-4 lg:hidden" aria-label="Navegação móvel">{links}</nav>}
          <div id="page-content" className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
