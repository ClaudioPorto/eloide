CREATE TYPE "BillingSubscriptionStatus" AS ENUM ('ACTIVE', 'CANCELED', 'EXPIRED');

CREATE TABLE "billing_subscriptions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" uuid NOT NULL,
  "name" text NOT NULL,
  "status" "BillingSubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
  "starts_at" date NOT NULL,
  "ends_at" date,
  "canceled_at" date,
  "cancellation_reason" text,
  "source_url" text,
  "source_note" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "billing_subscriptions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "billing_subscriptions_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "billing_subscriptions_tenant_id_status_starts_at_ends_at_idx"
  ON "billing_subscriptions"("tenant_id", "status", "starts_at", "ends_at");

CREATE TABLE "billing_subscription_capabilities" (
  "subscription_id" uuid NOT NULL,
  "capability_code" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "billing_subscription_capabilities_pkey" PRIMARY KEY ("subscription_id", "capability_code"),
  CONSTRAINT "billing_subscription_capabilities_subscription_id_fkey"
    FOREIGN KEY ("subscription_id") REFERENCES "billing_subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "billing_subscription_capabilities_capability_code_fkey"
    FOREIGN KEY ("capability_code") REFERENCES "capabilities"("code") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "billing_subscription_capabilities_capability_code_idx"
  ON "billing_subscription_capabilities"("capability_code");
