export type SupportedLegalNature = "MEI";
export type Step = "auth" | "profile" | "dashboard";

export type Session = {
  accessToken: string;
  tenantId: string;
  companyId: string;
};

export type Summary = {
  period: { from: string; to: string };
  cashFlow: {
    incomeSettled: string;
    expenseSettled: string;
    netSettled: string;
    closingBalance: string;
  };
  openObligationsCount: number;
  recentEntries: Array<{
    id: string;
    direction: "INCOME" | "EXPENSE";
    amount: string;
    occurredOn: string;
    description: string | null;
  }>;
};

export type Option = { id: string; name: string };
export type FinancialAccount = Option & {
  type: "CASH" | "BANK" | "CARD" | "OTHER";
  archivedAt: string | null;
};
export type FinancialCategory = Option & {
  direction: "INCOME" | "EXPENSE";
  archivedAt: string | null;
};
export type Capability = { code: string; name: string };

export type Subscription = {
  id: string;
  name: string;
  status: "ACTIVE" | "CANCELED" | "EXPIRED";
  startsAt: string;
  endsAt: string | null;
  capabilities: Array<{ capabilityCode: string }>;
};

export type FiscalLimitAlert = {
  status: "NO_RULE" | "OK" | "WARNING" | "EXCEEDED";
  applicableRevenue: string;
  proportionalLimit: string;
  warningThresholdAmount: string;
  exceededBy: string;
  noAutoDisqualification: boolean;
};

export type ComplianceItem = {
  id: string;
  type: "DAS_MONTHLY" | "ANNUAL_DECLARATION";
  dueOn: string;
  description: string | null;
  isOverdue: boolean;
};

export type FinancialEntry = {
  id: string;
  direction: "INCOME" | "EXPENSE";
  amount: string;
  occurredOn: string;
  description: string | null;
};

export type BusinessProfile = {
  id: string;
  legalNatureCode: string;
  qualificationCode: string;
  officialSizeCode: string;
  taxRegimeCode: string;
  taxSystemCode: string;
  economicActivityCode: string | null;
  validFrom: string;
  validTo: string | null;
};
