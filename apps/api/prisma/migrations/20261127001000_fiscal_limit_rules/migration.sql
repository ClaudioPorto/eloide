CREATE TABLE "fiscal_limit_rules" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "category" text NOT NULL,
  "applicable_qualification_code" text,
  "annual_limit_amount" decimal(18,2) NOT NULL,
  "warning_threshold_percent" decimal(5,2) NOT NULL,
  "valid_from" date NOT NULL,
  "valid_to" date,
  "source_url" text NOT NULL,
  "source_note" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fiscal_limit_rules_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "fiscal_limit_rules_company_id_fkey"
    FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "fiscal_limit_rules_tenant_id_company_id_category_valid_from_valid_to_idx"
  ON "fiscal_limit_rules"("tenant_id", "company_id", "category", "valid_from", "valid_to");
