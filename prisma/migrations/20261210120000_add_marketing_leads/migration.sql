-- CreateTable
CREATE TABLE "MarketingLeadSearch" (
    "id" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "region" TEXT,
    "cities" TEXT NOT NULL DEFAULT '',
    "placeTypes" TEXT NOT NULL,
    "limit" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "placesFound" INTEGER NOT NULL DEFAULT 0,
    "sitesChecked" INTEGER NOT NULL DEFAULT 0,
    "leadsAdded" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "MarketingLeadSearch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketingLead" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "otherEmails" TEXT,
    "name" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "region" TEXT,
    "city" TEXT,
    "address" TEXT,
    "website" TEXT,
    "phone" TEXT,
    "category" TEXT,
    "rating" DOUBLE PRECISION,
    "reviews" INTEGER,
    "osmId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'new',
    "searchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketingLead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketingLeadSearch_createdAt_idx" ON "MarketingLeadSearch"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MarketingLead_email_key" ON "MarketingLead"("email");

-- CreateIndex
CREATE INDEX "MarketingLead_countryCode_region_idx" ON "MarketingLead"("countryCode", "region");

-- CreateIndex
CREATE INDEX "MarketingLead_status_idx" ON "MarketingLead"("status");

-- AddForeignKey
ALTER TABLE "MarketingLead" ADD CONSTRAINT "MarketingLead_searchId_fkey" FOREIGN KEY ("searchId") REFERENCES "MarketingLeadSearch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

