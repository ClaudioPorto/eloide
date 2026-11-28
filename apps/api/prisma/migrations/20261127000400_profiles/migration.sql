CREATE TYPE "ClassificationKind" AS ENUM (
  'LEGAL_NATURE',
  'LEGAL_FORM',
  'QUALIFICATION',
  'OFFICIAL_SIZE',
  'TAX_REGIME',
  'TAX_SYSTEM',
  'ECONOMIC_ACTIVITY'
);

CREATE TABLE "classification_catalog" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "kind" "ClassificationKind" NOT NULL,
  "code" text NOT NULL,
  "label" text NOT NULL,
  "description" text,
  "source_url" text,
  "source_note" text,
  "valid_from" date NOT NULL,
  "valid_to" date,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "classification_catalog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "classification_catalog_kind_code_valid_from_key"
    UNIQUE ("kind", "code", "valid_from")
);

CREATE INDEX "classification_catalog_kind_valid_from_valid_to_idx"
  ON "classification_catalog"("kind", "valid_from", "valid_to");

CREATE TABLE "business_profiles" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "company_id" uuid NOT NULL,
  "legal_nature_code" text NOT NULL,
  "legal_form_code" text,
  "qualification_code" text NOT NULL,
  "official_size_code" text NOT NULL,
  "tax_regime_code" text NOT NULL,
  "tax_system_code" text NOT NULL,
  "economic_activity_code" text,
  "valid_from" date NOT NULL,
  "valid_to" date,
  "source_url" text,
  "source_note" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  CONSTRAINT "business_profiles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "business_profiles_tenant_company_fkey"
    FOREIGN KEY ("tenant_id", "company_id")
    REFERENCES "companies"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "business_profiles_tenant_company_valid_from_key"
    UNIQUE ("tenant_id", "company_id", "valid_from")
);

CREATE INDEX "business_profiles_tenant_company_valid_from_valid_to_idx"
  ON "business_profiles"("tenant_id", "company_id", "valid_from", "valid_to");

INSERT INTO "classification_catalog"
  ("kind", "code", "label", "description", "source_url", "source_note", "valid_from")
VALUES
  ('LEGAL_NATURE', 'EI', 'Empresário Individual',
   'Natureza jurídica abrangida pelo enquadramento MEI conforme elegibilidade aplicável.',
   'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
   'Classificação textual inicial; confirmar vigência e elegibilidade com fonte oficial.',
   DATE '2026-11-27'),
  ('QUALIFICATION', 'MEI', 'Microempreendedor Individual',
   'Enquadramento empresarial registrado sem decisões fiscais automáticas.',
   'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
   'Enquadramento, não sistema tributário.',
   DATE '2026-11-27'),
  ('OFFICIAL_SIZE', 'MEI', 'MEI',
   'Porte/enquadramento do MEI no catálogo inicial.',
   'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
   'Não substitui validação cadastral oficial.',
   DATE '2026-11-27'),
  ('TAX_REGIME', 'SIMPLES_NACIONAL', 'Simples Nacional',
   'Regime tributário associado ao enquadramento MEI.',
   'https://www.gov.br/receitafederal',
   'Regime separado do enquadramento MEI e da sistemática SIMEI.',
   DATE '2026-11-27'),
  ('TAX_SYSTEM', 'SIMEI', 'SIMEI',
   'Sistemática de recolhimento associada ao MEI.',
   'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
   'Sistemática distinta do enquadramento MEI.',
   DATE '2026-11-27');
