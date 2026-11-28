import { FormEvent, useState } from "react";
import { Card, Field, FieldCompact, Submit } from "./form-controls";
import {
  Capability,
  FinancialAccount,
  FinancialCategory,
  BusinessProfile,
  ComplianceItem,
  FinancialEntry,
  FiscalLimitAlert,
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
    <section className="space-y-5">
      <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
            mode === "register" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
          }`}
        >
          Criar conta
        </button>
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
            mode === "login" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
          }`}
        >
          Entrar
        </button>
      </div>

      <form onSubmit={authenticate} className="space-y-4">
        {mode === "register" && (
          <>
            <Field name="displayName" label="Seu nome" autoComplete="name" />
            <Field name="tenantName" label="Tenant" />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field name="organizationName" label="Organização" />
              <Field name="companyName" label="Empresa" />
              <Field name="establishmentName" label="Estabelecimento" />
            </div>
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
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="legalNature">Natureza jurídica</label>
            <select
              id="legalNature"
              name="legalNature"
              defaultValue="MEI"
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100"
            >
              <option value="MEI">Microempreendedor Individual (MEI)</option>
              <option value="EI" disabled>Empresário Individual (EI)</option>
              <option value="LTDA" disabled>Sociedade Limitada (LTDA)</option>
              <option value="SA" disabled>Sociedade Anônima (S.A.)</option>
              <option value="SLU" disabled>Sociedade Limitada Unipessoal (SLU)</option>
            </select>
            <p className="mt-2 text-xs text-slate-500">Outras naturezas ainda não são suportadas.</p>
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
  profiles,
  dirty,
  setDirty,
}: {
  loading: boolean;
  createProfile: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  profiles: BusinessProfile[];
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
}) {
  return (
    <form onSubmit={createProfile} onChange={() => setDirty(true)} className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-800">Etapa 2 de 2 · Perfil empresarial</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Defina a vigência inicial. O sistema preservará períodos anteriores e impedirá sobreposição.
        </p>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="validFrom">Início da vigência</label>
        <input
          id="validFrom"
          name="validFrom"
          type="date"
          required
          className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="validTo">Fim da vigência (opcional)</label>
        <input
          id="validTo"
          name="validTo"
          type="date"
          onChange={() => setDirty(true)}
          className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100"
        />
      </div>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        Perfil inicial: MEI, SIMEI e Simples Nacional.
      </div>
      {dirty && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Existem alterações ainda não salvas.
        </p>
      )}
      {profiles.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-800">Perfis cadastrados</p>
          {profiles.map((profile) => (
            <p key={profile.id} className="text-xs text-slate-600">
              {profile.qualificationCode} · {profile.validFrom.slice(0, 10)}
              {profile.validTo ? ` até ${profile.validTo.slice(0, 10)}` : " em aberto"}
            </p>
          ))}
        </div>
      )}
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
    <section className="mx-auto max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm text-slate-700">
        Sessão encontrada. Clique abaixo para carregar o painel.
      </p>
      <button
        type="button"
        onClick={loadDashboardData}
        disabled={loading}
        className="min-h-11 w-full rounded-xl bg-slate-950 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Carregando..." : "Carregar painel"}
      </button>
      <button type="button" onClick={logout} className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">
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
  accounts: FinancialAccount[];
  categories: FinancialCategory[];
  createAccount: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  updateAccount: (event: FormEvent<HTMLFormElement>, accountId: string) => Promise<void>;
  archiveAccount: (accountId: string) => Promise<void>;
  createCategory: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  updateCategory: (event: FormEvent<HTMLFormElement>, categoryId: string) => Promise<void>;
  archiveCategory: (categoryId: string) => Promise<void>;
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
  profiles: BusinessProfile[];
  enterpriseSummary: Array<{
    id: string;
    name: string;
    companies: Array<{ id: string; name: string; establishments: Array<{ id: string; name: string }> }>;
  }>;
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
  createAccount,
  updateAccount,
  archiveAccount,
  createCategory,
  updateCategory,
  archiveCategory,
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
  profiles,
  enterpriseSummary,
}: DashboardSectionProps) {
  const [editingAccountId, setEditingAccountId] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [includeArchived, setIncludeArchived] = useState(true);
  return (
    <section id="overview" className="scroll-mt-20 space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Período selecionado</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">
          {period.from.slice(0, 10)} até {period.to.slice(0, 10)}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card label="Entradas liquidadas" value={summary.cashFlow.incomeSettled} />
        <Card label="Saídas liquidadas" value={summary.cashFlow.expenseSettled} />
        <Card label="Saldo líquido" value={summary.cashFlow.netSettled} />
        <Card label="Obrigações abertas" value={String(summary.openObligationsCount)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div id="financial" className="scroll-mt-20 space-y-6">
          <form onSubmit={handleRefreshSummary} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="grid flex-1 grid-cols-2 gap-3">
                <FieldCompact name="from" label="Data inicial" type="date" value={period.from} onChange={(value) => setPeriod((prev) => ({ ...prev, from: value }))} />
                <FieldCompact name="to" label="Data final" type="date" value={period.to} onChange={(value) => setPeriod((prev) => ({ ...prev, to: value }))} />
              </div>
              <button type="submit" disabled={loading} className="min-h-11 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white disabled:opacity-60">
                {loading ? "Atualizando..." : "Atualizar"}
              </button>
            </div>
          </form>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">Lançamentos</h2>
                <p className="mt-1 text-xs text-slate-500">{entries.length} registros no período</p>
              </div>
              <select
                value={entriesDirection}
                onChange={(event) => setEntriesDirection(event.target.value as "ALL" | "INCOME" | "EXPENSE")}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-600"
                aria-label="Filtrar direção dos lançamentos"
              >
                <option value="ALL">Todos</option>
                <option value="INCOME">Entradas</option>
                <option value="EXPENSE">Saídas</option>
              </select>
            </div>
            {entries.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500">Nenhum lançamento encontrado para os filtros selecionados.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Descrição</th>
                      <th className="px-5 py-3 font-semibold">Data</th>
                      <th className="px-5 py-3 text-right font-semibold">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-medium text-slate-800">{entry.description || "Sem descrição"}</td>
                        <td className="px-5 py-3.5 text-slate-500">{entry.occurredOn.slice(0, 10)}</td>
                        <td className={`px-5 py-3.5 text-right font-semibold ${entry.direction === "INCOME" ? "text-emerald-700" : "text-red-700"}`}>
                          {entry.direction === "INCOME" ? "+" : "-"}{entry.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section id="fiscal" className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-semibold text-slate-950">Fiscal MEI</h2>
              <p className="mt-1 text-xs text-slate-500">Limite e obrigações</p>
            </div>
            {fiscalAlert && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-700">
                  Status de limite:{" "}
                  <strong className="text-slate-950">
                    {fiscalAlert.status === "EXCEEDED" ? "Excedido" : fiscalAlert.status === "WARNING" ? "Alerta" : fiscalAlert.status === "OK" ? "OK" : "Sem regra"}
                  </strong>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Receita: {fiscalAlert.applicableRevenue} · Limite proporcional: {fiscalAlert.proportionalLimit}
                </p>
              </div>
            )}
            <div className="mt-4 space-y-3">
              {openComplianceItems.length === 0 ? (
                <p className="text-sm text-slate-500">Nenhuma obrigação aberta no momento.</p>
              ) : openComplianceItems.map((item) => (
                <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">{item.type === "DAS_MONTHLY" ? "DAS mensal" : "Declaração anual"}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Vencimento: {item.dueOn.slice(0, 10)}{item.isOverdue ? " · Em atraso" : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => completeComplianceItem(item.id)}
                    disabled={complianceLoadingId === item.id}
                    className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 disabled:opacity-60"
                  >
                    {complianceLoadingId === item.id ? "Concluindo..." : "Marcar concluída"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <form onSubmit={submitQuickEntry} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold text-slate-950">Novo lançamento</h2>
              <p className="mt-1 text-xs text-slate-500">Entrada ou saída rápida</p>
            </div>
            <label className="block text-xs font-semibold text-slate-700">
              Conta
              <select name="accountId" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-600">
                <option value="">Selecione</option>
                {accounts.filter((account) => !account.archivedAt).map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Categoria
              <select name="categoryId" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-600">
                <option value="">Selecione</option>
                {categories.filter((category) => !category.archivedAt).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <FieldCompact name="amount" label="Valor" placeholder="0.00" />
              <FieldCompact name="occurredOn" label="Data" type="date" defaultValue={period.to} />
            </div>
            <FieldCompact name="description" label="Descrição (opcional)" required={false} />
            <button type="submit" disabled={quickLoading} className="min-h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white disabled:opacity-60">
              {quickLoading ? "Salvando..." : "Salvar lançamento"}
            </button>
          </form>

          <section id="subscription" className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Assinaturas</h2>
            <form onSubmit={createSubscription} className="mt-4 space-y-3">
              <FieldCompact name="name" label="Nome" />
              <div className="grid grid-cols-2 gap-3">
                <FieldCompact name="startsAt" label="Início" type="date" defaultValue={period.from} />
                <FieldCompact name="endsAt" label="Fim" type="date" required={false} />
              </div>
              <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-semibold text-slate-700">Capacidades</p>
                {capabilities.map((capability) => (
                  <label key={capability.code} className="flex items-start gap-2 text-xs text-slate-600">
                    <input type="checkbox" name="capabilityCode" value={capability.code} className="mt-0.5" />
                    <span>{capability.name}</span>
                  </label>
                ))}
              </div>
              <button type="submit" disabled={subscriptionLoading} className="min-h-11 w-full rounded-xl bg-slate-950 text-sm font-semibold text-white disabled:opacity-60">
                {subscriptionLoading ? "Salvando..." : "Criar assinatura"}
              </button>
            </form>
            <div className="mt-4 space-y-2">
              {subscriptions.map((subscription) => (
                <article key={subscription.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{subscription.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{subscription.status}</p>
                    </div>
                    {subscription.status === "ACTIVE" && (
                      <button
                        type="button"
                        onClick={() => cancelSubscription(subscription.id)}
                        disabled={cancelingSubscriptionId === subscription.id}
                        className="text-xs font-semibold text-red-700 disabled:opacity-60"
                      >
                        {cancelingSubscriptionId === subscription.id ? "Cancelando..." : "Cancelar"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section id="configuration" className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Configuração da conta</h2>
            <div className="mt-3 space-y-3">
              {enterpriseSummary.map((organization) => (
                <div key={organization.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-800">Organização: {organization.name}</p>
                  {organization.companies.map((company) => (
                    <div key={company.id} className="mt-2 text-xs text-slate-600">
                      <p>Empresa: {company.name}</p>
                      {company.establishments.map((establishment) => (
                        <p key={establishment.id}>Estabelecimento: {establishment.name}</p>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
              {profiles.length > 0 && (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-800">Perfil empresarial vigente</p>
                  {profiles.map((profile) => (
                    <p key={profile.id} className="mt-1 text-xs text-slate-600">
                      MEI · SIMEI · {profile.validFrom.slice(0, 10)}
                      {profile.validTo ? ` até ${profile.validTo.slice(0, 10)}` : " em aberto"}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-slate-200 pt-5">
              <h3 className="font-semibold text-slate-950">Contas financeiras</h3>
              <form onSubmit={createAccount} className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_auto] sm:items-end">
                <FieldCompact name="accountName" label="Nome da conta" />
                <label className="block text-xs font-semibold text-slate-700">
                  Tipo
                  <select name="accountType" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                    <option value="BANK">Banco</option>
                    <option value="CASH">Caixa</option>
                    <option value="CARD">Cartão</option>
                    <option value="OTHER">Outro</option>
                  </select>
                </label>
                <button type="submit" className="min-h-11 rounded-xl bg-slate-950 px-3 text-sm font-semibold text-white">Adicionar</button>
              </form>
              <FieldCompact name="accountFilter" label="Buscar conta" placeholder="Nome da conta" required={false} value={accountSearch} onChange={setAccountSearch} />
              <div className="mt-3 space-y-2">
                {accounts
                  .filter((account) => (includeArchived || !account.archivedAt))
                  .filter((account) => account.name.toLowerCase().includes(accountSearch.toLowerCase()))
                  .map((account) => (
                    <article key={account.id} className="rounded-xl border border-slate-200 p-3">
                      {editingAccountId === account.id ? (
                        <form onSubmit={(event) => updateAccount(event, account.id)} className="grid gap-2 sm:grid-cols-[1fr_130px_auto] sm:items-end">
                          <FieldCompact name="name" label="Nome" defaultValue={account.name} />
                          <label className="block text-xs font-semibold text-slate-700">
                            Tipo
                            <select name="type" defaultValue={account.type} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">
                              <option value="BANK">Banco</option>
                              <option value="CASH">Caixa</option>
                              <option value="CARD">Cartão</option>
                              <option value="OTHER">Outro</option>
                            </select>
                          </label>
                          <button type="submit" className="min-h-11 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white">Salvar</button>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{account.name}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {account.type}{account.archivedAt ? " · Arquivada" : " · Ativa"}
                            </p>
                          </div>
                          {!account.archivedAt && (
                            <div className="flex gap-3 text-xs font-semibold">
                              <button type="button" onClick={() => setEditingAccountId(account.id)} className="text-slate-700">Editar</button>
                              <button type="button" onClick={() => archiveAccount(account.id)} className="text-red-700">Arquivar</button>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-5">
              <h3 className="font-semibold text-slate-950">Categorias financeiras</h3>
              <form onSubmit={createCategory} className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_auto] sm:items-end">
                <FieldCompact name="categoryName" label="Nome da categoria" />
                <label className="block text-xs font-semibold text-slate-700">
                  Direção
                  <select name="categoryDirection" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                    <option value="INCOME">Entrada</option>
                    <option value="EXPENSE">Saída</option>
                  </select>
                </label>
                <button type="submit" className="min-h-11 rounded-xl bg-slate-950 px-3 text-sm font-semibold text-white">Adicionar</button>
              </form>
              <FieldCompact name="categoryFilter" label="Buscar categoria" placeholder="Nome da categoria" required={false} value={categorySearch} onChange={setCategorySearch} />
              <div className="mt-3 space-y-2">
                {categories
                  .filter((category) => (includeArchived || !category.archivedAt))
                  .filter((category) => category.name.toLowerCase().includes(categorySearch.toLowerCase()))
                  .map((category) => (
                    <article key={category.id} className="rounded-xl border border-slate-200 p-3">
                      {editingCategoryId === category.id ? (
                        <form onSubmit={(event) => updateCategory(event, category.id)} className="grid gap-2 sm:grid-cols-[1fr_130px_auto] sm:items-end">
                          <FieldCompact name="name" label="Nome" defaultValue={category.name} />
                          <label className="block text-xs font-semibold text-slate-700">
                            Direção
                            <select name="direction" defaultValue={category.direction} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">
                              <option value="INCOME">Entrada</option>
                              <option value="EXPENSE">Saída</option>
                            </select>
                          </label>
                          <button type="submit" className="min-h-11 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white">Salvar</button>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{category.name}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {category.direction === "INCOME" ? "Entrada" : "Saída"}{category.archivedAt ? " · Arquivada" : " · Ativa"}
                            </p>
                          </div>
                          {!category.archivedAt && (
                            <div className="flex gap-3 text-xs font-semibold">
                              <button type="button" onClick={() => setEditingCategoryId(category.id)} className="text-slate-700">Editar</button>
                              <button type="button" onClick={() => archiveCategory(category.id)} className="text-red-700">Arquivar</button>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={includeArchived} onChange={(event) => setIncludeArchived(event.target.checked)} />
              Mostrar registros arquivados
            </label>
            <button
              type="button"
              onClick={logout}
              className="mt-4 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-700"
            >
              Encerrar sessão
            </button>
          </section>
        </aside>
      </div>
    </section>
  );
}
