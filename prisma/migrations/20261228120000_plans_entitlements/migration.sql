-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "scheduledPlan" TEXT,
ADD COLUMN     "scheduledAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PlanConfig" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "priceMonthCents" INTEGER NOT NULL,
    "priceYearCents" INTEGER NOT NULL,
    "entitlements" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanConfig_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "UsageCounter" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UsageCounter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UsageCounter_userId_key_period_key" ON "UsageCounter"("userId", "key", "period");


-- Seed the catalogue (entitlements stay in code defaults until overridden).
INSERT INTO "PlanConfig" ("code", "name", "priceMonthCents", "priceYearCents", "entitlements", "updatedAt") VALUES
  ('free', 'Grátis', 0, 0, '{}', CURRENT_TIMESTAMP),
  ('essential', 'Essential', 990, 9900, '{}', CURRENT_TIMESTAMP),
  ('service', 'Service', 2990, 29900, '{}', CURRENT_TIMESTAMP),
  ('hospitality', 'Hospitality', 4990, 49900, '{}', CURRENT_TIMESTAMP),
  ('groups', 'Grupos', 2490, 24900, '{}', CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;
