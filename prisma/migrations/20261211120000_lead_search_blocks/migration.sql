-- AlterTable
ALTER TABLE "MarketingLeadSearch" ADD COLUMN     "alreadyCaptured" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "remaining" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MarketingCheckedPlace" (
    "osmId" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketingCheckedPlace_pkey" PRIMARY KEY ("osmId")
);

-- CreateIndex
CREATE INDEX "MarketingCheckedPlace_countryCode_idx" ON "MarketingCheckedPlace"("countryCode");

