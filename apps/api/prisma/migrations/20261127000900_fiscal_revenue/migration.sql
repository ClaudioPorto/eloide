CREATE TABLE "fiscal_revenue_records" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "recognized_on" date NOT NULL,
  "gross_amount" decimal(18,2) NOT NULL,
  "eligible" boolean NOT NULL DEFAULT true,
  "description" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fiscal_revenue_records_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "fiscal_revenue_records_company_id_fkey"
    FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "fiscal_revenue_records_tenant_id_company_id_recognized_on_eligible_idx"
  ON "fiscal_revenue_records"("tenant_id", "company_id", "recognized_on", "eligible");

INSERT INTO "capabilities"
  ("code", "name", "description", "eligible_qualification_code")
VALUES
  ('fiscal.read', 'Consultar receita fiscal',
   'Permite consultar consolidação de receita bruta por competência fiscal.',
   NULL),
  ('fiscal.write', 'Registrar receita fiscal',
   'Permite registrar receitas fiscais elegíveis por competência fiscal.',
   NULL)
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "tenant_capabilities" ("tenant_id", "capability_code", "enabled", "valid_from")
SELECT t."id", c."code", true, DATE '2026-11-27'
FROM "tenants" t
JOIN "capabilities" c
  ON c."code" IN ('fiscal.read', 'fiscal.write')
ON CONFLICT ("tenant_id", "capability_code") DO NOTHING;
