CREATE TYPE "FinancialAccountType" AS ENUM ('CASH', 'BANK', 'CARD', 'OTHER');
CREATE TYPE "FinancialCategoryDirection" AS ENUM ('INCOME', 'EXPENSE');

CREATE TABLE "financial_accounts" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "name" text NOT NULL,
  "type" "FinancialAccountType" NOT NULL,
  "archived_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  CONSTRAINT "financial_accounts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_accounts_tenant_company_fkey"
    FOREIGN KEY ("tenant_id", "company_id")
    REFERENCES "companies"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "financial_accounts_tenant_id_company_id_archived_at_idx"
  ON "financial_accounts"("tenant_id", "company_id", "archived_at");

CREATE TABLE "financial_categories" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "name" text NOT NULL,
  "direction" "FinancialCategoryDirection" NOT NULL,
  "archived_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  CONSTRAINT "financial_categories_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_categories_tenant_company_fkey"
    FOREIGN KEY ("tenant_id", "company_id")
    REFERENCES "companies"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "financial_categories_tenant_id_company_id_archived_at_idx"
  ON "financial_categories"("tenant_id", "company_id", "archived_at");

INSERT INTO "capabilities"
  ("code", "name", "description", "eligible_qualification_code")
VALUES
  ('financial.read', 'Consultar contas e categorias financeiras',
   'Permite listar contas e categorias financeiras por empresa autorizada.',
   NULL),
  ('financial.write', 'Gerenciar contas e categorias financeiras',
   'Permite cadastrar e arquivar contas e categorias financeiras por empresa autorizada.',
   NULL);

INSERT INTO "tenant_capabilities" ("tenant_id", "capability_code", "enabled", "valid_from")
SELECT t."id", c."code", true, DATE '2026-11-27'
FROM "tenants" t
JOIN "capabilities" c ON c."code" IN ('financial.read', 'financial.write')
ON CONFLICT ("tenant_id", "capability_code") DO NOTHING;
