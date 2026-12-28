-- AlterTable
ALTER TABLE "Menu" ADD COLUMN     "masterMenuId" TEXT,
ADD COLUMN     "syncedAt" TIMESTAMP(3);
-- AlterTable
ALTER TABLE "MenuSection" ADD COLUMN     "masterSectionId" TEXT;
-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN     "localHidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "localPrice" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "masterItemId" TEXT;
-- AlterTable
ALTER TABLE "MenuItemVariant" ADD COLUMN     "masterVariantId" TEXT;
-- CreateIndex
CREATE INDEX "Menu_masterMenuId_idx" ON "Menu"("masterMenuId");
-- CreateIndex
CREATE INDEX "MenuSection_masterSectionId_idx" ON "MenuSection"("masterSectionId");
-- CreateIndex
CREATE INDEX "MenuItem_masterItemId_idx" ON "MenuItem"("masterItemId");
-- AddForeignKey
ALTER TABLE "Menu" ADD CONSTRAINT "Menu_masterMenuId_fkey" FOREIGN KEY ("masterMenuId") REFERENCES "Menu"("id") ON DELETE SET NULL ON UPDATE CASCADE;
