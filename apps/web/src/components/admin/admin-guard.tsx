"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../../features/session/session-provider";

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { hydrated, session } = useSession();

  useEffect(() => {
    if (hydrated && !session) router.replace("/login");
  }, [hydrated, router, session]);

  if (!hydrated || !session) return <p className="p-8 text-sm text-slate-500">Carregando sessão...</p>;
  return children;
}
