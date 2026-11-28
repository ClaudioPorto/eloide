"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../session/session-provider";

export function EntryRedirect() {
  const router = useRouter();
  const { hydrated, session } = useSession();

  useEffect(() => {
    if (hydrated) router.replace(session ? "/dashboard" : "/login");
  }, [hydrated, router, session]);

  return <p className="p-8 text-sm text-slate-500">Carregando...</p>;
}
