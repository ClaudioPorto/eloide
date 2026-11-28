"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  AuthSection,
  DashboardBootstrapSection,
  DashboardSection,
  ProfileSection,
} from "./components/sections";
import {
  Capability,
  ComplianceItem,
  FinancialEntry,
  FiscalLimitAlert,
  Option,
  Session,
  Step,
  Subscription,
  Summary,
  SupportedLegalNature,
} from "./types";

const PROFILE_LEGAL_NATURE_CODE: Record<SupportedLegalNature, string> = {
  MEI: "EI",
};

const SESSION_STORAGE_KEY = "eloide-web-session";
const DEFAULT_PERIOD = { from: "2026-01-01", to: "2026-12-31" };

function readStoredSession(): Session | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Session;
    if (!parsed.accessToken || !parsed.tenantId || !parsed.companyId) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

function apiUrl() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:3001`;
  }
  return "http://localhost:3001";
}

export default function Home() {
  const defaultPeriod = useMemo(() => DEFAULT_PERIOD, []);
  const initialSession = useMemo(() => readStoredSession(), []);
  const [step, setStep] = useState<Step>(initialSession ? "dashboard" : "auth");
  const [mode, setMode] = useState<"register" | "login">(initialSession ? "login" : "register");
  const [session, setSession] = useState<Session | null>(initialSession);
  const [legalNature, setLegalNature] = useState<SupportedLegalNature>("MEI");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [period, setPeriod] = useState(defaultPeriod);
  const [accounts, setAccounts] = useState<Option[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [quickLoading, setQuickLoading] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [cancelingSubscriptionId, setCancelingSubscriptionId] = useState("");
  const [fiscalAlert, setFiscalAlert] = useState<FiscalLimitAlert | null>(null);
  const [openComplianceItems, setOpenComplianceItems] = useState<ComplianceItem[]>([]);
  const [complianceLoadingId, setComplianceLoadingId] = useState("");
  const [entries, setEntries] = useState<FinancialEntry[]>([]);
  const [entriesDirection, setEntriesDirection] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");

  async function api(
    path: string,
    init: RequestInit = {},
    context?: { accessToken?: string; tenantId?: string },
  ) {
    const response = await fetch(`${apiUrl()}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(context?.accessToken ? { Authorization: `Bearer ${context.accessToken}` } : {}),
        ...(context?.tenantId ? { "X-Tenant-Id": context.tenantId } : {}),
        ...init.headers,
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.message ?? "Não foi possível concluir a operação.");
    }
    return body;
  }

  function persistSession(nextSession: Session | null) {
    setSession(nextSession);
    if (typeof window === "undefined") {
      return;
    }
    if (!nextSession) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
  }

  async function resolveCompanyId(accessToken: string, tenantId: string) {
    const enterprise = await api("/enterprise", {}, { accessToken, tenantId });
    const firstCompanyId = enterprise?.[0]?.companies?.[0]?.id as string | undefined;
    if (!firstCompanyId) {
      throw new Error("Nenhuma empresa encontrada para este tenant.");
    }
    return firstCompanyId;
  }

  async function refreshDashboardData(nextSession: Session, range = period) {
    const [
      nextSummary,
      nextAccounts,
      nextCategories,
      nextSubscriptions,
      nextCapabilities,
      nextFiscalAlert,
      nextOpenCompliance,
      nextEntries,
    ] = await Promise.all([
      api(
        `/mobile/companies/${nextSession.companyId}/summary?from=${range.from}&to=${range.to}`,
        {},
        nextSession,
      ) as Promise<Summary>,
      api(`/financial/companies/${nextSession.companyId}/accounts`, {}, nextSession),
      api(`/financial/companies/${nextSession.companyId}/categories`, {}, nextSession),
      api("/billing/tenant/subscriptions", {}, nextSession),
      api("/platform/capabilities", {}, { accessToken: nextSession.accessToken }),
      api(`/fiscal/companies/${nextSession.companyId}/limit-alert?from=${range.from}&to=${range.to}`, {}, nextSession),
      api(`/fiscal/companies/${nextSession.companyId}/compliance-items?status=OPEN`, {}, nextSession),
      api(
        `/financial/companies/${nextSession.companyId}/entries?from=${range.from}&to=${range.to}${entriesDirection === "ALL" ? "" : `&direction=${entriesDirection}`}`,
        {},
        nextSession,
      ),
    ]);
    setSummary(nextSummary);
    setAccounts(nextAccounts);
    setCategories(nextCategories);
    setSubscriptions(nextSubscriptions);
    setCapabilities(nextCapabilities);
    setFiscalAlert(nextFiscalAlert);
    setOpenComplianceItems(nextOpenCompliance);
    setEntries(nextEntries);
  }

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      if (mode === "register") {
        const tenantName = String(form.get("tenantName")).trim();
        const selectedLegalNature = String(form.get("legalNature")) as SupportedLegalNature;
        const body = await api("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            displayName: form.get("displayName"),
            email: form.get("email"),
            password: form.get("password"),
            tenantName,
          }),
        });

        const provisioned = await api(
          "/enterprise/provision",
          {
            method: "POST",
            body: JSON.stringify({
              organizationName: tenantName,
              companyName: tenantName,
              establishmentName: tenantName,
            }),
          },
          {
            accessToken: body.accessToken,
            tenantId: body.tenant.id,
          },
        );

        persistSession({
          accessToken: body.accessToken,
          tenantId: body.tenant.id,
          companyId: provisioned.company.id,
        });
        setLegalNature(selectedLegalNature);
        setStep("profile");
      } else {
        const logged = await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: form.get("email"),
            password: form.get("password"),
          }),
        });

        const memberships = await api("/me/memberships", {}, { accessToken: logged.accessToken });
        const tenantId = memberships?.[0]?.tenant?.id as string | undefined;
        if (!tenantId) {
          throw new Error("Nenhum tenant associado ao usuário.");
        }
        const companyId = await resolveCompanyId(logged.accessToken, tenantId);
        const nextSession = { accessToken: logged.accessToken, tenantId, companyId };
        persistSession(nextSession);
        await refreshDashboardData(nextSession, defaultPeriod);
        setPeriod(defaultPeriod);
        setStep("dashboard");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) {
      return;
    }
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/enterprise/companies/${session.companyId}/profiles`,
        {
          method: "POST",
          body: JSON.stringify({
            legalNatureCode: PROFILE_LEGAL_NATURE_CODE[legalNature],
            qualificationCode: "MEI",
            officialSizeCode: "MEI",
            taxRegimeCode: "SIMPLES_NACIONAL",
            taxSystemCode: "SIMEI",
            validFrom: form.get("validFrom"),
          }),
        },
        session,
      );
      await refreshDashboardData(session, defaultPeriod);
      setPeriod(defaultPeriod);
      setStep("dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao salvar perfil.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRefreshSummary(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) {
      return;
    }
    setError("");
    setLoading(true);
    try {
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao atualizar resumo.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDashboardData() {
    if (!session) {
      return;
    }
    setError("");
    setLoading(true);
    try {
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao carregar painel.");
    } finally {
      setLoading(false);
    }
  }

  async function createSubscription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) {
      return;
    }
    setError("");
    setSubscriptionLoading(true);
    const form = new FormData(event.currentTarget);
    const selectedCapabilities = form
      .getAll("capabilityCode")
      .map((value) => String(value))
      .filter(Boolean);
    try {
      await api(
        "/billing/tenant/subscriptions",
        {
          method: "POST",
          body: JSON.stringify({
            name: form.get("name"),
            startsAt: form.get("startsAt"),
            endsAt: form.get("endsAt") || undefined,
            capabilityCodes: selectedCapabilities,
          }),
        },
        session,
      );
      await refreshDashboardData(session, period);
      event.currentTarget.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar assinatura.");
    } finally {
      setSubscriptionLoading(false);
    }
  }

  async function cancelSubscription(subscriptionId: string) {
    if (!session) {
      return;
    }
    setError("");
    setCancelingSubscriptionId(subscriptionId);
    try {
      await api(
        `/billing/tenant/subscriptions/${subscriptionId}/cancel`,
        {
          method: "PATCH",
          body: JSON.stringify({
            canceledAt: period.to,
            reason: "Cancelamento solicitado no painel web",
          }),
        },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao cancelar assinatura.");
    } finally {
      setCancelingSubscriptionId("");
    }
  }

  async function completeComplianceItem(itemId: string) {
    if (!session) {
      return;
    }
    setError("");
    setComplianceLoadingId(itemId);
    try {
      await api(
        `/fiscal/companies/${session.companyId}/compliance-items/${itemId}/complete`,
        {
          method: "PATCH",
          body: JSON.stringify({
            completedOn: period.to,
            completionNote: "Concluído pelo painel web",
          }),
        },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao concluir obrigação.");
    } finally {
      setComplianceLoadingId("");
    }
  }

  async function submitQuickEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) {
      return;
    }
    setError("");
    setQuickLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/mobile/companies/${session.companyId}/quick-entry`,
        {
          method: "POST",
          body: JSON.stringify({
            accountId: form.get("accountId"),
            categoryId: form.get("categoryId"),
            amount: form.get("amount"),
            occurredOn: form.get("occurredOn"),
            description: form.get("description"),
          }),
        },
        session,
      );
      await refreshDashboardData(session, period);
      event.currentTarget.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar lançamento.");
    } finally {
      setQuickLoading(false);
    }
  }

  function logout() {
    persistSession(null);
    setSummary(null);
    setAccounts([]);
    setCategories([]);
    setSubscriptions([]);
    setCapabilities([]);
    setFiscalAlert(null);
    setOpenComplianceItems([]);
    setEntries([]);
    setStep("auth");
    setMode("login");
    setError("");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="mb-8">
        <p className="text-sm font-semibold text-emerald-700">Eloide MEI</p>
        <h1 className="mt-1 text-2xl font-semibold">
          {step === "dashboard" ? "Painel web" : "Comece a usar"}
        </h1>
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {step === "auth" && (
        <AuthSection
          mode={mode}
          setMode={setMode}
          loading={loading}
          authenticate={authenticate}
        />
      )}

      {step === "profile" && (
        <ProfileSection
          loading={loading}
          createProfile={createProfile}
        />
      )}

      {step === "dashboard" && !summary && (
        <DashboardBootstrapSection
          loading={loading}
          loadDashboardData={loadDashboardData}
          logout={logout}
        />
      )}

      {step === "dashboard" && summary && (
        <DashboardSection
          summary={summary}
          period={period}
          setPeriod={setPeriod}
          loading={loading}
          handleRefreshSummary={handleRefreshSummary}
          entriesDirection={entriesDirection}
          setEntriesDirection={setEntriesDirection}
          submitQuickEntry={submitQuickEntry}
          quickLoading={quickLoading}
          accounts={accounts}
          categories={categories}
          createSubscription={createSubscription}
          subscriptionLoading={subscriptionLoading}
          capabilities={capabilities}
          subscriptions={subscriptions}
          cancelSubscription={cancelSubscription}
          cancelingSubscriptionId={cancelingSubscriptionId}
          fiscalAlert={fiscalAlert}
          openComplianceItems={openComplianceItems}
          completeComplianceItem={completeComplianceItem}
          complianceLoadingId={complianceLoadingId}
          entries={entries}
          logout={logout}
        />
      )}
    </main>
  );
}

