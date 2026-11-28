import { FormEvent } from "react";
import { Card, Field, FieldCompact, Submit } from "./form-controls";
import {
  Capability,
  ComplianceItem,
  FinancialEntry,
  FiscalLimitAlert,
  Option,
  Subscription,
  Summary,
} from "../types";

export function AuthSection({
  mode,
  setMode,
  loading,
  authenticate,
}: {
  mode: "register" | "login";
  setMode: (mode: "register" | "login") => void;
  loading: boolean;
  authenticate: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-zinc-100 p-1">
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "register" ? "bg-white" : ""}`}
        >
          Criar conta
        </button>
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white" : ""}`}
        >
          Entrar
        </button>
      </div>

      <form onSubmit={authenticate} className="space-y-4">
        {mode === "register" && (
          <>
            <Field name="displayName" label="Seu nome" autoComplete="name" />
            <Field name="tenantName" label="Nome do ambiente" />
          </>
        )}
        <Field name="email" label="E-mail" type="email" autoComplete="email" />
        <Field
          name="password"
          label="Senha"
          type="password"
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          minLength={12}
        />

        {mode === "register" && (
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="legalNature">Natureza jurídica</label>
            <select
              id="legalNature"
              name="legalNature"
              defaultValue="MEI"
              className="w-full rounded-lg border border-zinc-300 px-3 py-3"
            >
              <option value="MEI">Microempreendedor Individual (MEI)</option>
              <option value="EI" disabled>Empresário Individual (EI)</option>
              <option value="LTDA" disabled>Sociedade Limitada (LTDA)</option>
              <option value="SA" disabled>Sociedade Anônima (S.A.)</option>
              <option value="SLU" disabled>Sociedade Limitada Unipessoal (SLU)</option>
            </select>
            <p className="mt-1 text-xs text-zinc-500">Outras naturezas ainda não são suportadas.</p>
          </div>
        )}
        <Submit loading={loading} label={mode === "register" ? "Criar conta" : "Entrar"} />
      </form>
    </section>
  );
}

export function ProfileSection({
  loading,
  createProfile,
}: {
  loading: boolean;
  createProfile: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  return (
    <form onSubmit={createProfile} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="validFrom">Início da vigência</label>
        <input
          id="validFrom"
          name="validFrom"
          type="date"
          required
          className="w-full rounded-lg border border-zinc-300 px-3 py-3"
        />
      </div>
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm">
        Perfil inicial: MEI, SIMEI e Simples Nacional.
      </div>
      <Submit loading={loading} label="Salvar perfil" />
    </form>
  );
}

export function DashboardBootstrapSection({
  loading,
  loadDashboardData,
  logout,
}: {
  loading: boolean;
  loadDashboardData: () => Promise<void>;
  logout: () => void;
}) {
  return (
    <section className="space-y-4 rounded-lg border border-zinc-200 p-4">
      <p className="text-sm text-zinc-700">
        Sessão encontrada. Clique abaixo para carregar o painel.
      </p>
      <button
        type="button"
        onClick={loadDashboardData}
        disabled={loading}
        className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Carregando..." : "Carregar painel"}
      </button>
      <button type="button" onClick={logout} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
        Sair
      </button>
    </section>
  );
}

type DashboardSectionProps = {
  summary: Summary;
  period: { from: string; to: string };
  setPeriod: (updater: (prev: { from: string; to: string }) => { from: string; to: string }) => void;
  loading: boolean;
  handleRefreshSummary: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  entriesDirection: "ALL" | "INCOME" | "EXPENSE";
  setEntriesDirection: (value: "ALL" | "INCOME" | "EXPENSE") => void;
  submitQuickEntry: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  quickLoading: boolean;
  accounts: Option[];
  categories: Option[];
  createSubscription: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  subscriptionLoading: boolean;
  capabilities: Capability[];
  subscriptions: Subscription[];
  cancelSubscription: (subscriptionId: string) => Promise<void>;
  cancelingSubscriptionId: string;
  fiscalAlert: FiscalLimitAlert | null;
  openComplianceItems: ComplianceItem[];
  completeComplianceItem: (itemId: string) => Promise<void>;
  complianceLoadingId: string;
  entries: FinancialEntry[];
  logout: () => void;
};

export function DashboardSection({
  summary,
  period,
  setPeriod,
  loading,
  handleRefreshSummary,
  entriesDirection,
  setEntriesDirection,
  submitQuickEntry,
  quickLoading,
  accounts,
  categories,
  createSubscription,
  subscriptionLoading,
  capabilities,
  subscriptions,
  cancelSubscription,
  cancelingSubscriptionId,
  fiscalAlert,
  openComplianceItems,
  completeComplianceItem,
  complianceLoadingId,
  entries,
  logout,
}: DashboardSectionProps) {
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Card label="Entradas" value={summary.cashFlow.incomeSettled} />
        <Card label="Saídas" value={summary.cashFlow.expenseSettled} />
        <Card label="Saldo líquido" value={summary.cashFlow.netSettled} />
        <Card label="Obrigações abertas" value={String(summary.openObligationsCount)} />
      </div>

      <form onSubmit={handleRefreshSummary} className="grid grid-cols-2 gap-2 rounded-lg border border-zinc-200 p-3">
        <FieldCompact
          name="from"
          label="De"
          type="date"
          value={period.from}
          onChange={(value) => setPeriod((prev) => ({ ...prev, from: value }))}
        />
        <FieldCompact
          name="to"
          label="Até"
          type="date"
          value={period.to}
          onChange={(value) => setPeriod((prev) => ({ ...prev, to: value }))}
        />
        <button
          type="submit"
          disabled={loading}
          className="col-span-2 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Atualizar resumo
        </button>
        <label className="col-span-2 block text-xs">
          <span className="mb-1 block text-zinc-600">Direção dos lançamentos</span>
          <select
            value={entriesDirection}
            onChange={(event) => setEntriesDirection(event.target.value as "ALL" | "INCOME" | "EXPENSE")}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="ALL">Todos</option>
            <option value="INCOME">Entradas</option>
            <option value="EXPENSE">Saídas</option>
          </select>
        </label>
      </form>

      <form onSubmit={submitQuickEntry} className="space-y-3 rounded-lg border border-zinc-200 p-3">
        <h2 className="text-sm font-semibold">Lançamento rápido</h2>
        <select name="accountId" required className="w-full rounded-lg border border-zinc-300 px-3 py-2">
          <option value="">Selecione a conta</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>{account.name}</option>
          ))}
        </select>
        <select name="categoryId" required className="w-full rounded-lg border border-zinc-300 px-3 py-2">
          <option value="">Selecione a categoria</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <FieldCompact name="amount" label="Valor" placeholder="0.00" />
          <FieldCompact
            name="occurredOn"
            label="Data"
            type="date"
            defaultValue={period.to}
          />
        </div>
        <FieldCompact name="description" label="Descrição (opcional)" />
        <button
          type="submit"
          disabled={quickLoading}
          className="w-full rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {quickLoading ? "Salvando..." : "Salvar lançamento"}
        </button>
      </form>

      <div className="rounded-lg border border-zinc-200 p-3">
        <h2 className="mb-2 text-sm font-semibold">Últimos lançamentos</h2>
        <ul className="space-y-2 text-sm">
          {summary.recentEntries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between">
              <span>{entry.description || "Sem descrição"}</span>
              <span className={entry.direction === "INCOME" ? "text-emerald-700" : "text-red-700"}>
                {entry.direction === "INCOME" ? "+" : "-"}{entry.amount}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <section className="space-y-3 rounded-lg border border-zinc-200 p-3">
        <h2 className="text-sm font-semibold">Assinaturas e capacidades</h2>
        <form onSubmit={createSubscription} className="space-y-2">
          <FieldCompact name="name" label="Nome da assinatura" />
          <div className="grid grid-cols-2 gap-2">
            <FieldCompact name="startsAt" label="Início" type="date" defaultValue={period.from} />
            <FieldCompact name="endsAt" label="Fim (opcional)" type="date" required={false} />
          </div>
          <div className="space-y-1 rounded-lg border border-zinc-200 p-2">
            <p className="text-xs font-medium text-zinc-600">Capacidades contratadas</p>
            {capabilities.map((capability) => (
              <label key={capability.code} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="capabilityCode" value={capability.code} />
                <span>{capability.name} ({capability.code})</span>
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={subscriptionLoading}
            className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {subscriptionLoading ? "Salvando..." : "Criar assinatura"}
          </button>
        </form>

        <ul className="space-y-2 text-sm">
          {subscriptions.map((subscription) => (
            <li key={subscription.id} className="rounded-lg border border-zinc-200 p-2">
              <p className="font-medium">{subscription.name}</p>
              <p className="text-xs text-zinc-600">
                Status: {subscription.status} • Capacidades: {subscription.capabilities.map((cap) => cap.capabilityCode).join(", ")}
              </p>
              {subscription.status === "ACTIVE" && (
                <button
                  type="button"
                  onClick={() => cancelSubscription(subscription.id)}
                  disabled={cancelingSubscriptionId === subscription.id}
                  className="mt-2 rounded-lg border border-zinc-300 px-2 py-1 text-xs"
                >
                  {cancelingSubscriptionId === subscription.id ? "Cancelando..." : "Cancelar"}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-lg border border-zinc-200 p-3">
        <h2 className="text-sm font-semibold">Fiscal MEI</h2>
        {fiscalAlert && (
          <div className="rounded-lg bg-zinc-50 p-3 text-sm">
            <p>
              Status de limite:{" "}
              <strong>
                {fiscalAlert.status === "EXCEEDED"
                  ? "Excedido"
                  : fiscalAlert.status === "WARNING"
                    ? "Alerta"
                    : fiscalAlert.status === "OK"
                      ? "OK"
                      : "Sem regra"}
              </strong>
            </p>
            <p className="text-xs text-zinc-600">
              Receita: {fiscalAlert.applicableRevenue} • Limite proporcional: {fiscalAlert.proportionalLimit}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-600">Obrigações em aberto</p>
          {openComplianceItems.length === 0 && (
            <p className="text-sm text-zinc-600">Nenhuma obrigação aberta no momento.</p>
          )}
          {openComplianceItems.map((item) => (
            <article key={item.id} className="rounded-lg border border-zinc-200 p-2 text-sm">
              <p className="font-medium">
                {item.type === "DAS_MONTHLY" ? "DAS mensal" : "Declaração anual"}
              </p>
              <p className="text-xs text-zinc-600">
                Vencimento: {item.dueOn.slice(0, 10)}
                {item.isOverdue ? " • Em atraso" : ""}
              </p>
              {item.description && <p className="text-xs">{item.description}</p>}
              <button
                type="button"
                onClick={() => completeComplianceItem(item.id)}
                disabled={complianceLoadingId === item.id}
                className="mt-2 rounded-lg border border-zinc-300 px-2 py-1 text-xs"
              >
                {complianceLoadingId === item.id ? "Concluindo..." : "Marcar como concluída"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 p-3">
        <h2 className="mb-2 text-sm font-semibold">Lançamentos no período</h2>
        {entries.length === 0 && (
          <p className="text-sm text-zinc-600">Nenhum lançamento encontrado para os filtros selecionados.</p>
        )}
        <ul className="space-y-2 text-sm">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-2 py-2">
              <div>
                <p>{entry.description || "Sem descrição"}</p>
                <p className="text-xs text-zinc-500">{entry.occurredOn.slice(0, 10)}</p>
              </div>
              <span className={entry.direction === "INCOME" ? "text-emerald-700" : "text-red-700"}>
                {entry.direction === "INCOME" ? "+" : "-"}{entry.amount}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <button type="button" onClick={logout} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
        Sair
      </button>
    </section>
  );
}
