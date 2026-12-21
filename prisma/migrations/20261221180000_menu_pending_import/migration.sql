-- AlterTable
ALTER TABLE "Menu" ADD COLUMN     "importReadyEmailAt" TIMESTAMP(3),
ADD COLUMN     "pendingImportAt" TIMESTAMP(3),
ADD COLUMN     "pendingImportJobId" TEXT;

