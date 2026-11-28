"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Field, Submit } from "../../components/ui/form-controls";
import { apiRequest } from "../../lib/api-client";
import { useSession } from "../session/session-provider";
import type { Session } from "../../domain/types";

type RegisterResponse = {
  accessToken: string;
  tenant: { id: string };
};

export function LoginPage() {
  const router = useRouter();
  const { setSession } = useSession();
  const [mode, setMode] = useState<"register" | "login">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      if (mode === "login") {
        const logged = await apiRequest<{ accessToken: string }>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
        });
        const memberships = await apiRequest<Array<{ tenant: { id: string } }>>(
          "/me/memberships",
          {},
          { accessToken: logged.accessToken },
        );
        const tenantId = memberships[0]?.tenant.id;
        if (!tenantId) throw new Error("Nenhum tenant associado ao usuário.");
        const enterprise = await apiRequest<Array<{ companies: Array<{ id: string }> }>>(
          "/enterprise",
          {},
          { accessToken: logged.accessToken, tenantId },
        );
        const companyId = enterprise[0]?.companies[0]?.id;
        if (!companyId) throw new Error("Nenhuma empresa encontrada para este tenant.");
        setSession({ accessToken: logged.accessToken, tenantId, companyId });
        router.replace("/dashboard");
        return;
      }

      const registered = await apiRequest<RegisterResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          displayName: form.get("displayName"),
          email: form.get("email"),
          password: form.get("password"),
          tenantName: form.get("tenantName"),
        }),
      });
      const provisioned = await apiRequest<{ company: { id: string } }>(
        "/enterprise/provision",
        {
          method: "POST",
          body: JSON.stringify({
            organizationName: form.get("organizationName"),
            companyName: form.get("companyName"),
            establishmentName: form.get("establishmentName"),
          }),
        },
        { accessToken: registered.accessToken, tenantId: registered.tenant.id },
      );
      const session: Session = {
        accessToken: registered.accessToken,
        tenantId: registered.tenant.id,
        companyId: provisioned.company.id,
      };
      setSession(session);
      router.replace("/onboarding");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button type="button" onClick={() => setMode("register")} className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${mode === "register" ? "bg-white shadow-sm" : "text-slate-500"}`}>Criar conta</button>
        <button type="button" onClick={() => setMode("login")} className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${mode === "login" ? "bg-white shadow-sm" : "text-slate-500"}`}>Entrar</button>
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <form onSubmit={authenticate} className="space-y-4">
        {mode === "register" && <>
          <Field name="displayName" label="Seu nome" autoComplete="name" />
          <Field name="tenantName" label="Tenant" />
          <div className="grid gap-3 sm:grid-cols-3"><Field name="organizationName" label="Organização" /><Field name="companyName" label="Empresa" /><Field name="establishmentName" label="Estabelecimento" /></div>
        </>}
        <Field name="email" label="E-mail" type="email" autoComplete="email" />
        <Field name="password" label="Senha" type="password" minLength={12} autoComplete={mode === "register" ? "new-password" : "current-password"} />
        <Submit loading={loading} label={mode === "register" ? "Criar conta" : "Entrar"} />
      </form>
    </section>
  );
}
