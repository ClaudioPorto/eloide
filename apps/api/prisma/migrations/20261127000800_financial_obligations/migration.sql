CREATE TYPE "FinancialObligationStatus" AS ENUM ('OPEN', 'PARTIALLY_SETTLED', 'SETTLED', 'CANCELED');

CREATE TABLE "financial_obligations" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "category_id" uuid NOT NULL,
  "direction" "FinancialCategoryDirection" NOT NULL,
  "total_amount" decimal(18,2) NOT NULL,
  "settled_amount" decimal(18,2) NOT NULL DEFAULT 0,
  "due_on" date NOT NULL,
  "description" text,
  "status" "FinancialObligationStatus" NOT NULL DEFAULT 'OPEN',
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  CONSTRAINT "financial_obligations_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_obligations_tenant_company_fkey"
    FOREIGN KEY ("tenant_id", "company_id")
    REFERENCES "companies"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "financial_obligations_category_fkey"
    FOREIGN KEY ("category_id") REFERENCES "financial_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "financial_obligations_tenant_id_company_id_status_due_on_idx"
  ON "financial_obligations"("tenant_id", "company_id", "status", "due_on");
CREATE INDEX "financial_obligations_tenant_id_company_id_due_on_idx"
  ON "financial_obligations"("tenant_id", "company_id", "due_on");

CREATE TABLE "financial_obligation_settlements" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "obligation_id" uuid NOT NULL,
  "entry_id" uuid NOT NULL,
  "amount" decimal(18,2) NOT NULL,
  "settled_on" date NOT NULL,
  "idempotency_key" text NOT NULL,
  "description" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "financial_obligation_settlements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_obligation_settlements_obligation_fkey"
    FOREIGN KEY ("obligation_id") REFERENCES "financial_obligations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "financial_obligation_settlements_entry_fkey"
    FOREIGN KEY ("entry_id") REFERENCES "financial_entries"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "financial_obligation_settlements_entry_id_key" UNIQUE ("entry_id"),
  CONSTRAINT "financial_obligation_settlements_obligation_id_idempotency_key_key"
    UNIQUE ("obligation_id", "idempotency_key")
);

CREATE INDEX "financial_obligation_settlements_tenant_company_obligation_settled_on_idx"
  ON "financial_obligation_settlements"("tenant_id", "company_id", "obligation_id", "settled_on");
