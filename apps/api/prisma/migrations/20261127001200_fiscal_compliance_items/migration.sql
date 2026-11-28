CREATE TYPE "FiscalComplianceType" AS ENUM ('DAS_MONTHLY', 'ANNUAL_DECLARATION');
CREATE TYPE "FiscalComplianceStatus" AS ENUM ('OPEN', 'COMPLETED', 'CANCELED');

CREATE TABLE "fiscal_compliance_items" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "type" "FiscalComplianceType" NOT NULL,
  "status" "FiscalComplianceStatus" NOT NULL DEFAULT 'OPEN',
  "competence_start" date NOT NULL,
  "competence_end" date NOT NULL,
  "due_on" date NOT NULL,
  "amount_due" decimal(18,2),
  "source_url" text,
  "source_note" text,
  "description" text,
  "completed_on" date,
  "completion_protocol" text,
  "completion_note" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fiscal_compliance_items_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "fiscal_compliance_items_company_id_fkey"
    FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "fiscal_compliance_items_tenant_id_company_id_type_due_on_key"
  ON "fiscal_compliance_items"("tenant_id", "company_id", "type", "due_on");

CREATE INDEX "fiscal_compliance_items_tenant_id_company_id_status_due_on_idx"
  ON "fiscal_compliance_items"("tenant_id", "company_id", "status", "due_on");

CREATE INDEX "fiscal_compliance_items_tenant_id_company_id_type_competence_start_competence_end_idx"
  ON "fiscal_compliance_items"("tenant_id", "company_id", "type", "competence_start", "competence_end");
