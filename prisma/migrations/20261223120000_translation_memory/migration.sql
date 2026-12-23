-- CreateTable
CREATE TABLE "TranslationMemory" (
    "id" TEXT NOT NULL,
    "sourceLang" TEXT NOT NULL,
    "targetLang" TEXT NOT NULL,
    "sourceText" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "provider" TEXT,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TranslationMemory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TranslationMemory_sourceText_idx" ON "TranslationMemory"("sourceText");

-- CreateIndex
CREATE UNIQUE INDEX "TranslationMemory_sourceLang_targetLang_sourceText_key" ON "TranslationMemory"("sourceLang", "targetLang", "sourceText");

