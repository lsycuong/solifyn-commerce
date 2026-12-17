-- AlterTable
ALTER TABLE "refunds" ADD COLUMN     "providerCreatedAt" TIMESTAMP(3),
ADD COLUMN     "reason" TEXT,
ADD COLUMN     "referenceValue" TEXT;
