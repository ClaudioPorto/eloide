CREATE TABLE "capabilities" (
  "code" text NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "eligible_qualification_code" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "capabilities_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "tenant_capabilities" (
  "tenant_id" uuid NOT NULL,
  "capability_code" text NOT NULL,
  "enabled" boolean NOT NULL DEFAULT true,
  "valid_from" date NOT NULL,
  "valid_to" date,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tenant_capabilities_pkey" PRIMARY KEY ("tenant_id", "capability_code"),
  CONSTRAINT "tenant_capabilities_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "tenant_capabilities_capability_code_fkey"
    FOREIGN KEY ("capability_code") REFERENCES "capabilities"("code") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "tenant_capabilities_tenant_id_enabled_valid_from_valid_to_idx"
  ON "tenant_capabilities"("tenant_id", "enabled", "valid_from", "valid_to");

INSERT INTO "capabilities"
  ("code", "name", "description", "eligible_qualification_code")
VALUES
  ('enterprise.read', 'Consultar estrutura empresarial',
   'Permite consultar organização, empresa e estabelecimento do tenant.',
   NULL),
  ('enterprise.write', 'Provisionar estrutura empresarial',
   'Permite criar estrutura empresarial dentro do tenant autorizado.',
   NULL),
  ('profile.read', 'Consultar perfil empresarial',
   'Permite consultar perfis temporais e catálogo empresarial.',
   NULL),
  ('profile.write', 'Alterar perfil empresarial',
   'Permite criar perfis temporais para empresas elegíveis.',
   'MEI');

INSERT INTO "tenant_capabilities" ("tenant_id", "capability_code", "enabled", "valid_from")
SELECT t."id", c."code", true, DATE '2026-11-27'
FROM "tenants" t
CROSS JOIN "capabilities" c;
