"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api-client";
import { useSession } from "../session/session-provider";
import type { BusinessProfile } from "../../domain/types";
import { Submit } from "../../components/ui/form-controls";

export function OnboardingPage() {
  const router = useRouter();
  const { session, hydrated } = useSession();
  const [profiles, setProfiles] = useState<BusinessProfile[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (hydrated && !session) router.replace("/login");
  }, [hydrated, router, session]);

  useEffect(() => {
    if (!session) return;
    apiRequest<BusinessProfile[]>(`/enterprise/companies/${session.companyId}/profiles`, {}, session)
      .then(setProfiles)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Erro ao carregar perfil."));
  }, [session]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const form = new FormData(event.currentTarget);
    const validFrom = String(form.get("validFrom"));
    const validTo = String(form.get("validTo"));
    if (validTo && validTo < validFrom) {
      setError("A vigência final não pode anteceder a vigência inicial.");
      return;
    }
    const overlap = profiles.some((profile) => validFrom <= (profile.validTo?.slice(0, 10) ?? "9999-12-31") && (validTo || "9999-12-31") >= profile.validFrom.slice(0, 10));
    if (overlap) {
      setError("A vigência informada sobrepõe um perfil cadastrado.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await apiRequest(`/enterprise/companies/${session.companyId}/profiles`, {
        method: "POST",
        body: JSON.stringify({
          legalNatureCode: "EI",
          qualificationCode: "MEI",
          officialSizeCode: "MEI",
          taxRegimeCode: "SIMPLES_NACIONAL",
          taxSystemCode: "SIMEI",
          validFrom,
          ...(validTo ? { validTo } : {}),
        }),
      }, session);
      setDirty(false);
      router.replace("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao salvar perfil.");
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated || !session) return <p className="text-sm text-slate-500">Carregando...</p>;
  return (
    <form onSubmit={create} onChange={() => setDirty(true)} className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm"><strong>Etapa 2 de 2</strong><p className="mt-1 text-slate-500">O histórico temporal será preservado sem sobreposição.</p></div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <label className="block text-sm font-semibold text-slate-700">Início da vigência<input required name="validFrom" type="date" className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
      <label className="block text-sm font-semibold text-slate-700">Fim da vigência (opcional)<input name="validTo" type="date" className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Perfil inicial: MEI, SIMEI e Simples Nacional.</div>
      {dirty && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Existem alterações não salvas.</p>}
      <Submit loading={loading} label="Salvar perfil" />
    </form>
  );
}
