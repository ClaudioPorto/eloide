CREATE TABLE "financial_entries" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "account_id" uuid NOT NULL,
  "category_id" uuid NOT NULL,
  "direction" "FinancialCategoryDirection" NOT NULL,
  "amount" decimal(18,2) NOT NULL,
  "occurred_on" date NOT NULL,
  "description" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  CONSTRAINT "financial_entries_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_entries_tenant_company_fkey"
    FOREIGN KEY ("tenant_id", "company_id")
    REFERENCES "companies"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "financial_entries_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "financial_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "financial_entries_category_fkey"
    FOREIGN KEY ("category_id") REFERENCES "financial_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "financial_entries_tenant_id_company_id_occurred_on_idx"
  ON "financial_entries"("tenant_id", "company_id", "occurred_on");
CREATE INDEX "financial_entries_tenant_id_company_id_direction_occurred_on_idx"
  ON "financial_entries"("tenant_id", "company_id", "direction", "occurred_on");

CREATE TABLE "financial_entry_revisions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "entry_id" uuid NOT NULL,
  "changed_by_user_id" uuid,
  "reason" text NOT NULL,
  "previous_account_id" uuid NOT NULL,
  "previous_category_id" uuid NOT NULL,
  "previous_direction" "FinancialCategoryDirection" NOT NULL,
  "previous_amount" decimal(18,2) NOT NULL,
  "previous_occurred_on" date NOT NULL,
  "previous_description" text,
  "next_account_id" uuid NOT NULL,
  "next_category_id" uuid NOT NULL,
  "next_direction" "FinancialCategoryDirection" NOT NULL,
  "next_amount" decimal(18,2) NOT NULL,
  "next_occurred_on" date NOT NULL,
  "next_description" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "financial_entry_revisions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "financial_entry_revisions_entry_fkey"
    FOREIGN KEY ("entry_id") REFERENCES "financial_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "financial_entry_revisions_changed_by_user_fkey"
    FOREIGN KEY ("changed_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "financial_entry_revisions_entry_id_created_at_idx"
  ON "financial_entry_revisions"("entry_id", "created_at");
