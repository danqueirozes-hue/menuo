-- Partner portal profiles: admin | user.
ALTER TABLE "Partner" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'user';

-- New pipeline: Lead | Contato feito | Em negociação | Proposta | Período teste | Venda faturada.
ALTER TABLE "PartnerDeal" ALTER COLUMN "stage" SET DEFAULT 'lead';
UPDATE "PartnerDeal" SET "stage" = 'contacted' WHERE "stage" = 'contact';
UPDATE "PartnerDeal" SET "stage" = 'negotiating' WHERE "stage" = 'meeting';

-- Camila Chaves is the first portal admin (requested 2026-12-21).
UPDATE "Partner" SET "role" = 'admin' WHERE "id" = 'cmxtsvyhu0000l8099l3rpfp3';
