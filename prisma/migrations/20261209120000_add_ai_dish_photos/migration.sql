-- AI-generated illustrative dish photos.
ALTER TABLE "MenuItem" ADD COLUMN "photoAi" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "aiPhotoCount" INTEGER NOT NULL DEFAULT 0;
