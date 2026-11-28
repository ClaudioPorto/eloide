"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AuthSection,
  DashboardBootstrapSection,
  DashboardSection,
  ProfileSection,
} from "./components/sections";
import {
  Capability,
  BusinessProfile,
  FinancialAccount,
  FinancialCategory,
  ComplianceItem,
  FinancialEntry,
  FiscalLimitAlert,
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
type DashboardSectionId = "overview" | "financial" | "fiscal" | "subscription" | "configuration";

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
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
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
  const [activeSection, setActiveSection] = useState<DashboardSectionId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profiles, setProfiles] = useState<BusinessProfile[]>([]);
  const [enterpriseSummary, setEnterpriseSummary] = useState<Array<{
    id: string;
    name: string;
    companies: Array<{ id: string; name: string; establishments: Array<{ id: string; name: string }> }>;
  }>>([]);
  const [profileDirty, setProfileDirty] = useState(false);

  useEffect(() => {
    if (!profileDirty) {
      return;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [profileDirty]);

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
    if (response.status === 401 && step !== "auth") {
      persistSession(null);
      setSummary(null);
      setProfiles([]);
      setEnterpriseSummary([]);
      setProfileDirty(false);
      setStep("auth");
      setMode("login");
      setError("Sua sessão expirou. Entre novamente.");
    }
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
      nextEnterprise,
      nextProfiles,
    ] = await Promise.all([
      api(
        `/mobile/companies/${nextSession.companyId}/summary?from=${range.from}&to=${range.to}`,
        {},
        nextSession,
      ) as Promise<Summary>,
      api(`/financial/companies/${nextSession.companyId}/accounts?includeArchived=true`, {}, nextSession),
      api(`/financial/companies/${nextSession.companyId}/categories?includeArchived=true`, {}, nextSession),
      api("/billing/tenant/subscriptions", {}, nextSession),
      api("/platform/capabilities", {}, { accessToken: nextSession.accessToken }),
      api(`/fiscal/companies/${nextSession.companyId}/limit-alert?from=${range.from}&to=${range.to}`, {}, nextSession),
      api(`/fiscal/companies/${nextSession.companyId}/compliance-items?status=OPEN`, {}, nextSession),
      api(
        `/financial/companies/${nextSession.companyId}/entries?from=${range.from}&to=${range.to}${entriesDirection === "ALL" ? "" : `&direction=${entriesDirection}`}`,
        {},
        nextSession,
      ),
      api("/enterprise", {}, nextSession),
      api(`/enterprise/companies/${nextSession.companyId}/profiles`, {}, nextSession),
    ]);
    setSummary(nextSummary);
    setAccounts(nextAccounts);
    setCategories(nextCategories);
    setSubscriptions(nextSubscriptions);
    setCapabilities(nextCapabilities);
    setFiscalAlert(nextFiscalAlert);
    setOpenComplianceItems(nextOpenCompliance);
    setEntries(nextEntries);
    setEnterpriseSummary(nextEnterprise);
    setProfiles(nextProfiles);
  }

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      if (mode === "register") {
        const tenantName = String(form.get("tenantName")).trim();
        const organizationName = String(form.get("organizationName") || tenantName).trim();
        const companyName = String(form.get("companyName") || tenantName).trim();
        const establishmentName = String(form.get("establishmentName") || tenantName).trim();
        const selectedLegalNature = String(form.get("legalNature")) as SupportedLegalNature;
        if (!tenantName || !organizationName || !companyName || !establishmentName) {
          throw new Error("Preencha tenant, organização, empresa e estabelecimento.");
        }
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
              organizationName,
              companyName,
              establishmentName,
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
    const validFrom = String(form.get("validFrom") ?? "");
    const validTo = String(form.get("validTo") ?? "");
    if (!validFrom) {
      setError("Informe o início da vigência.");
      setLoading(false);
      return;
    }
    if (validTo && validTo < validFrom) {
      setError("A vigência final não pode anteceder a vigência inicial.");
      setLoading(false);
      return;
    }
    const overlaps = profiles.some((profile) => {
      const profileFrom = profile.validFrom.slice(0, 10);
      const profileTo = profile.validTo?.slice(0, 10) ?? "9999-12-31";
      const newTo = validTo || "9999-12-31";
      return validFrom <= profileTo && newTo >= profileFrom;
    });
    if (overlaps) {
      setError("A vigência informada sobrepõe um perfil já cadastrado.");
      setLoading(false);
      return;
    }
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
            validFrom,
            ...(validTo ? { validTo } : {}),
          }),
        },
        session,
      );
      await refreshDashboardData(session, defaultPeriod);
      setPeriod(defaultPeriod);
      setProfileDirty(false);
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

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/financial/companies/${session.companyId}/accounts`,
        {
          method: "POST",
          body: JSON.stringify({ name: form.get("accountName"), type: form.get("accountType") }),
        },
        session,
      );
      await refreshDashboardData(session, period);
      event.currentTarget.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar conta.");
    }
  }

  async function updateAccount(event: FormEvent<HTMLFormElement>, accountId: string) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/financial/companies/${session.companyId}/accounts/${accountId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ name: form.get("name"), type: form.get("type") }),
        },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao editar conta.");
    }
  }

  async function archiveAccount(accountId: string) {
    if (!session) return;
    if (!window.confirm("Arquivar esta conta? O histórico será preservado.")) return;
    setError("");
    try {
      await api(
        `/financial/companies/${session.companyId}/accounts/${accountId}/archive`,
        { method: "PATCH" },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao arquivar conta.");
    }
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/financial/companies/${session.companyId}/categories`,
        {
          method: "POST",
          body: JSON.stringify({ name: form.get("categoryName"), direction: form.get("categoryDirection") }),
        },
        session,
      );
      await refreshDashboardData(session, period);
      event.currentTarget.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao criar categoria.");
    }
  }

  async function updateCategory(event: FormEvent<HTMLFormElement>, categoryId: string) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api(
        `/financial/companies/${session.companyId}/categories/${categoryId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ name: form.get("name"), direction: form.get("direction") }),
        },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao editar categoria.");
    }
  }

  async function archiveCategory(categoryId: string) {
    if (!session) return;
    if (!window.confirm("Arquivar esta categoria? O histórico será preservado.")) return;
    setError("");
    try {
      await api(
        `/financial/companies/${session.companyId}/categories/${categoryId}/archive`,
        { method: "PATCH" },
        session,
      );
      await refreshDashboardData(session, period);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao arquivar categoria.");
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
    setProfiles([]);
    setEnterpriseSummary([]);
    setProfileDirty(false);
    setStep("auth");
    setMode("login");
    setError("");
  }

  function navigateToSection(section: DashboardSectionId) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const dashboardNavItems: Array<{ id: DashboardSectionId; label: string }> = [
    { id: "overview", label: "Visão geral" },
    { id: "financial", label: "Financeiro" },
    { id: "fiscal", label: "Fiscal" },
    { id: "subscription", label: "Assinatura" },
    { id: "configuration", label: "Configuração" },
  ];

  const activeSectionLabel =
    dashboardNavItems.find((item) => item.id === activeSection)?.label ?? "Visão geral";

  return (
    <main id="main-content" className="min-h-screen bg-slate-100">
      <a
        href="#main-content"
        className="sr-only fixed left-3 top-3 z-50 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-950 focus:not-sr-only"
      >
        Ir para o conteúdo
      </a>
      {step === "dashboard" ? (
        <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
          <aside className="hidden border-r border-slate-200 bg-slate-950 px-4 py-6 lg:flex lg:flex-col">
            <div className="flex items-center gap-3 px-2">
              <div className="grid size-10 place-items-center rounded-xl bg-emerald-500 text-sm font-bold text-slate-950">E</div>
              <div>
                <p className="font-semibold text-white">Eloide MEI</p>
                <p className="text-xs text-slate-400">Gestão empresarial</p>
              </div>
            </div>
            <nav className="mt-8 space-y-1" aria-label="Navegação principal">
              {dashboardNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id)}
                  aria-current={activeSection === item.id ? "page" : undefined}
                  className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    activeSection === item.id
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={logout}
              className="mt-auto rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-900"
            >
              Sair da conta
            </button>
          </aside>

          <div className="min-w-0">
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-500">Eloide MEI / {activeSectionLabel}</p>
                <h1 className="truncate text-lg font-semibold text-slate-950">{activeSectionLabel}</h1>
              </div>
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((open) => !open)}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-admin-navigation"
                  className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                >
                  Menu
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                >
                  Sair
                </button>
              </div>
            </header>

            {mobileMenuOpen && (
              <nav
                id="mobile-admin-navigation"
                className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden"
                aria-label="Navegação móvel"
              >
                <div className="grid grid-cols-2 gap-2">
                  {dashboardNavItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateToSection(item.id)}
                      aria-current={activeSection === item.id ? "page" : undefined}
                      className={`min-h-11 rounded-xl px-3 text-left text-sm font-semibold ${
                        activeSection === item.id
                          ? "bg-slate-950 text-white"
                          : "border border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </nav>
            )}

            <div className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
              {error && (
                <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}

              {summary ? (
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
                  profiles={profiles}
                  enterpriseSummary={enterpriseSummary}
                  createAccount={createAccount}
                  updateAccount={updateAccount}
                  archiveAccount={archiveAccount}
                  createCategory={createCategory}
                  updateCategory={updateCategory}
                  archiveCategory={archiveCategory}
                />
              ) : (
                <DashboardBootstrapSection
                  loading={loading}
                  loadDashboardData={loadDashboardData}
                  logout={logout}
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid min-h-screen lg:grid-cols-[minmax(360px,44%)_minmax(0,1fr)]">
          <aside className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-emerald-500 text-lg font-bold text-slate-950">E</div>
              <div>
                <p className="font-semibold">Eloide MEI</p>
                <p className="text-sm text-slate-400">Gestão simples para sua empresa</p>
              </div>
            </div>
            <div className="max-w-md">
              <p className="text-3xl font-semibold leading-tight">Organize suas finanças e obrigações em um só lugar.</p>
              <p className="mt-4 text-sm leading-6 text-slate-400">
                Caixa, resultado, receita bruta e acompanhamento fiscal em uma visão clara.
              </p>
            </div>
            <p className="text-xs text-slate-500">Eloide ERP · MEI</p>
          </aside>

          <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
            <section className="w-full max-w-md">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="grid size-10 place-items-center rounded-xl bg-slate-950 text-sm font-bold text-emerald-400">E</div>
                <div>
                  <p className="font-semibold text-slate-950">Eloide MEI</p>
                  <p className="text-xs text-slate-500">Gestão empresarial</p>
                </div>
              </div>
              <div className="mb-6">
                <p className="text-sm font-medium text-emerald-700">
                  {step === "profile" ? "Configuração inicial" : "Bem-vindo"}
                </p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
                  {step === "profile" ? "Complete seu perfil" : mode === "register" ? "Crie sua conta" : "Acesse sua conta"}
                </h1>
              </div>

              {error && (
                <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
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
                  profiles={profiles}
                  dirty={profileDirty}
                  setDirty={setProfileDirty}
                />
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}

