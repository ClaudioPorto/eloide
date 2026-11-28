"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  BusinessProfile,
  Capability,
  ComplianceItem,
  FinancialAccount,
  FinancialCategory,
  FinancialEntry,
  FiscalLimitAlert,
  Subscription,
  Summary,
} from "../../domain/types";
import { ApiError, apiRequest } from "../../lib/api-client";
import { useSession } from "../session/session-provider";

export const DEFAULT_PERIOD = { from: "2026-01-01", to: "2026-12-31" };

type Enterprise = {
  id: string;
  name: string;
  companies: Array<{
    id: string;
    name: string;
    establishments: Array<{ id: string; name: string }>;
  }>;
};

type AdminContextValue = {
  loading: boolean;
  error: string;
  setError: (message: string) => void;
  period: { from: string; to: string };
  setPeriod: (period: { from: string; to: string }) => void;
  entriesDirection: "ALL" | "INCOME" | "EXPENSE";
  setEntriesDirection: (direction: "ALL" | "INCOME" | "EXPENSE") => void;
  summary: Summary | null;
  accounts: FinancialAccount[];
  categories: FinancialCategory[];
  entries: FinancialEntry[];
  subscriptions: Subscription[];
  capabilities: Capability[];
  fiscalAlert: FiscalLimitAlert | null;
  complianceItems: ComplianceItem[];
  profiles: BusinessProfile[];
  enterprises: Enterprise[];
  refresh: () => Promise<void>;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const { session, logout } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(DEFAULT_PERIOD);
  const [entriesDirection, setEntriesDirection] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [entries, setEntries] = useState<FinancialEntry[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [fiscalAlert, setFiscalAlert] = useState<FiscalLimitAlert | null>(null);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
  const [profiles, setProfiles] = useState<BusinessProfile[]>([]);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);

  const request = useCallback(
    async <T,>(path: string, init: RequestInit = {}) => {
      try {
        return await apiRequest<T>(path, init, session ?? undefined);
      } catch (cause) {
        if (cause instanceof ApiError && cause.status === 401) {
          logout();
          throw new ApiError("Sua sessão expirou. Entre novamente.", 401);
        }
        throw cause;
      }
    },
    [logout, session],
  );

  const refresh = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      const direction = entriesDirection === "ALL" ? "" : `&direction=${entriesDirection}`;
      const [
        nextSummary,
        nextAccounts,
        nextCategories,
        nextEntries,
        nextSubscriptions,
        nextCapabilities,
        nextFiscalAlert,
        nextCompliance,
        nextProfiles,
        nextEnterprises,
      ] = await Promise.all([
        apiRequest<Summary>(`/mobile/companies/${session.companyId}/summary?from=${period.from}&to=${period.to}`, {}, session),
        apiRequest<FinancialAccount[]>(`/financial/companies/${session.companyId}/accounts?includeArchived=true`, {}, session),
        apiRequest<FinancialCategory[]>(`/financial/companies/${session.companyId}/categories?includeArchived=true`, {}, session),
        apiRequest<FinancialEntry[]>(`/financial/companies/${session.companyId}/entries?from=${period.from}&to=${period.to}${direction}`, {}, session),
        apiRequest<Subscription[]>("/billing/tenant/subscriptions", {}, session),
        apiRequest<Capability[]>("/platform/capabilities", {}, { accessToken: session.accessToken }),
        apiRequest<FiscalLimitAlert>(`/fiscal/companies/${session.companyId}/limit-alert?from=${period.from}&to=${period.to}`, {}, session),
        apiRequest<ComplianceItem[]>(`/fiscal/companies/${session.companyId}/compliance-items?status=OPEN`, {}, session),
        apiRequest<BusinessProfile[]>(`/enterprise/companies/${session.companyId}/profiles`, {}, session),
        apiRequest<Enterprise[]>("/enterprise", {}, session),
      ]);
      setSummary(nextSummary);
      setAccounts(nextAccounts);
      setCategories(nextCategories);
      setEntries(nextEntries);
      setSubscriptions(nextSubscriptions);
      setCapabilities(nextCapabilities);
      setFiscalAlert(nextFiscalAlert);
      setComplianceItems(nextCompliance);
      setProfiles(nextProfiles);
      setEnterprises(nextEnterprises);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) logout();
      setError(cause instanceof Error ? cause.message : "Erro ao carregar dados.");
    } finally {
      setLoading(false);
    }
  }, [entriesDirection, logout, period, session]);

  useEffect(() => {
    if (session) {
      queueMicrotask(() => void refresh());
    }
  }, [refresh, session]);

  const value = useMemo<AdminContextValue>(
    () => ({
      loading,
      error,
      setError,
      period,
      setPeriod,
      entriesDirection,
      setEntriesDirection,
      summary,
      accounts,
      categories,
      entries,
      subscriptions,
      capabilities,
      fiscalAlert,
      complianceItems,
      profiles,
      enterprises,
      refresh,
      request,
    }),
    [
      loading, error, period, entriesDirection, summary, accounts, categories, entries,
      subscriptions, capabilities, fiscalAlert, complianceItems, profiles, enterprises,
      refresh, request,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used within AdminProvider");
  return context;
}
