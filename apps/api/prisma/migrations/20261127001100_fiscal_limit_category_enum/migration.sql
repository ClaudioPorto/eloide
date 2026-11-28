CREATE TYPE "FiscalLimitCategory" AS ENUM ('MEI_GROSS_REVENUE');

ALTER TABLE "fiscal_limit_rules"
  ALTER COLUMN "category"
  TYPE "FiscalLimitCategory"
  USING "category"::"FiscalLimitCategory";
