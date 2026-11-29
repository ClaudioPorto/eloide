import Link from "next/link";
import type { ReactNode } from "react";

export function ModuleHeader({
  title,
  description,
  createHref,
  createLabel = "Novo registro",
  children,
}: {
  title: string;
  description: string;
  createHref?: string;
  createLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        {children}
        {createHref && <Link href={createHref} className="inline-flex min-h-11 items-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white">{createLabel}</Link>}
      </div>
    </div>
  );
}
