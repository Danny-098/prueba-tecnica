-- AlterTable
ALTER TABLE "Card" ADD COLUMN "fingerprint" VARCHAR(64);

-- CreateIndex
CREATE UNIQUE INDEX "Card_userId_fingerprint_key" ON "Card"("userId", "fingerprint");
