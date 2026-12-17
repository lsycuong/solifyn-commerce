/*
  Warnings:

  - You are about to drop the column `productLiveId` on the `collection_products` table. All the data in the column will be lost.
  - You are about to drop the column `merchantId` on the `collections` table. All the data in the column will be lost.
  - You are about to drop the column `orderId` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `productLiveId` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `businessAvatarUrl` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `businessType` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `dodoApiKey` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `dodoBrandId` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `dodoBusinessId` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `encryptedDodoApiKey` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingNote` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `statementDescriptor` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `storeName` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `subdomain` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `supportEmail` on the `merchants` table. All the data in the column will be lost.
  - You are about to drop the column `websiteUrl` on the `merchants` table. All the data in the column will be lost.
  - The primary key for the `store_pages` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `merchantId` on the `store_pages` table. All the data in the column will be lost.
  - You are about to drop the `customers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `merchant_wallets` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `orders` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `products_live` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `products_test` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[subdomain,livemode]` on the table `store_pages` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[businessId,livemode]` on the table `store_pages` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[subdomain]` on the table `templates` will be added. If there are existing duplicate values, this will fail.
  - Made the column `productId` on table `collection_products` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `businessId` to the `collections` table without a default value. This is not possible if the table is not empty.
  - Added the required column `businessId` to the `store_pages` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `store_pages` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- DropForeignKey
ALTER TABLE "collection_products" DROP CONSTRAINT "collection_products_productId_fkey";

-- DropForeignKey
ALTER TABLE "collection_products" DROP CONSTRAINT "collection_products_productLiveId_fkey";

-- DropForeignKey
ALTER TABLE "collections" DROP CONSTRAINT "collections_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "customers" DROP CONSTRAINT "customers_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "licenses" DROP CONSTRAINT "licenses_orderId_fkey";

-- DropForeignKey
ALTER TABLE "licenses" DROP CONSTRAINT "licenses_productId_fkey";

-- DropForeignKey
ALTER TABLE "licenses" DROP CONSTRAINT "licenses_productLiveId_fkey";

-- DropForeignKey
ALTER TABLE "merchant_wallets" DROP CONSTRAINT "merchant_wallets_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_customerId_fkey";

-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_productId_fkey";

-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_productLiveId_fkey";

-- DropForeignKey
ALTER TABLE "products_live" DROP CONSTRAINT "products_live_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "products_test" DROP CONSTRAINT "products_test_merchantId_fkey";

-- DropForeignKey
ALTER TABLE "store_pages" DROP CONSTRAINT "store_pages_merchantId_fkey";

-- DropIndex
DROP INDEX "licenses_orderId_key";

-- DropIndex
DROP INDEX "merchants_dodoBrandId_key";

-- DropIndex
DROP INDEX "merchants_subdomain_key";

-- AlterTable
ALTER TABLE "collection_products" DROP COLUMN "productLiveId",
ALTER COLUMN "productId" SET NOT NULL;

-- AlterTable
ALTER TABLE "collections" DROP COLUMN "merchantId",
ADD COLUMN     "businessId" TEXT NOT NULL,
ADD COLUMN     "isPermanentlyDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "livemode" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "licenses" DROP COLUMN "orderId",
DROP COLUMN "productLiveId",
ALTER COLUMN "customerEmail" DROP NOT NULL;

-- AlterTable
ALTER TABLE "merchants" DROP COLUMN "businessAvatarUrl",
DROP COLUMN "businessType",
DROP COLUMN "category",
DROP COLUMN "dodoApiKey",
DROP COLUMN "dodoBrandId",
DROP COLUMN "dodoBusinessId",
DROP COLUMN "encryptedDodoApiKey",
DROP COLUMN "location",
DROP COLUMN "onboardingNote",
DROP COLUMN "password",
DROP COLUMN "statementDescriptor",
DROP COLUMN "storeName",
DROP COLUMN "subdomain",
DROP COLUMN "supportEmail",
DROP COLUMN "websiteUrl",
ADD COLUMN     "activeBusinessId" TEXT,
ADD COLUMN     "activeBusinessIdTest" TEXT,
ADD COLUMN     "applicationFeePercent" DECIMAL(5,4) NOT NULL DEFAULT 0.025,
ADD COLUMN     "notifyOnSuccess" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "sendDigitalFileEmail" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "sendLicenseKeyEmail" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "store_pages" DROP CONSTRAINT "store_pages_pkey",
DROP COLUMN "merchantId",
ADD COLUMN     "businessId" TEXT NOT NULL,
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "livemode" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "storeName" TEXT,
ADD COLUMN     "subdomain" TEXT,
ADD CONSTRAINT "store_pages_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "templates" ADD COLUMN     "dummyProducts" JSONB,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "subdomain" TEXT;

-- DropTable
DROP TABLE "customers";

-- DropTable
DROP TABLE "merchant_wallets";

-- DropTable
DROP TABLE "orders";

-- DropTable
DROP TABLE "products_live";

-- DropTable
DROP TABLE "products_test";

-- CreateTable
CREATE TABLE "businesses" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "whopId" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "whopApiKey" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "sendCustomerEmails" BOOLEAN NOT NULL DEFAULT true,
    "memberCount" INTEGER NOT NULL DEFAULT 0,
    "route" TEXT,
    "logoUrl" TEXT,
    "publishedReviewsCount" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "targetAudience" TEXT,
    "socialLinks" JSONB,
    "affiliateInstructions" TEXT,
    "whopWebhookId" TEXT,
    "whopWebhookSecret" TEXT,
    "whopCreatedAt" TIMESTAMP(3),
    "whopUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "businesses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(15,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "category" TEXT NOT NULL DEFAULT 'general',
    "tags" TEXT NOT NULL DEFAULT '',
    "brand" TEXT,
    "taxCategory" TEXT,
    "pricingType" TEXT NOT NULL DEFAULT 'one_time',
    "discount" DECIMAL(15,2),
    "hasLicenseKey" BOOLEAN NOT NULL DEFAULT false,
    "hasDigitalDelivery" BOOLEAN NOT NULL DEFAULT false,
    "isTaxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "digitalLink" TEXT,
    "instructions" TEXT,
    "activationLimit" TEXT,
    "activationMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "isPermanentlyDeleted" BOOLEAN NOT NULL DEFAULT false,
    "billingPeriod" INTEGER,
    "trialPeriodDays" INTEGER,
    "expirationDays" INTEGER,
    "brandId" TEXT,
    "payWhatYouWant" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "businessId" TEXT NOT NULL,
    "whopId" TEXT,
    "whopRawResponse" JSONB,
    "customFields" JSONB,
    "stock" INTEGER,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "whopId" TEXT,
    "whopCheckoutConfigId" TEXT,
    "grossAmount" DECIMAL(15,2) NOT NULL,
    "subtotal" DECIMAL(15,2),
    "usdTotal" DECIMAL(15,2),
    "feeAmount" DECIMAL(15,2),
    "amountAfterFees" DECIMAL(15,2),
    "refundedAmount" DECIMAL(15,2) DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "substatus" TEXT,
    "customerEmail" TEXT NOT NULL,
    "customerName" TEXT,
    "customerUsername" TEXT,
    "customerWhopId" TEXT,
    "whopProductId" TEXT,
    "productTitle" TEXT,
    "productRoute" TEXT,
    "planId" TEXT,
    "membershipId" TEXT,
    "membershipStatus" TEXT,
    "billingAddress" JSONB,
    "paymentMethod" TEXT,
    "cardBrand" TEXT,
    "cardLast4" TEXT,
    "items" JSONB,
    "customFields" JSONB,
    "checkoutUrl" TEXT,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "refundable" BOOLEAN NOT NULL DEFAULT false,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "voidable" BOOLEAN NOT NULL DEFAULT false,
    "paidAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "disputeAlertedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "businessId" TEXT NOT NULL,
    "rawWhopData" JSONB,
    "filesSnapshot" JSONB,
    "licenseKey" TEXT,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checkout_links" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "productId" TEXT,
    "collectionId" TEXT,
    "customerName" TEXT,
    "customerEmail" TEXT,
    "addressLine1" TEXT,
    "city" TEXT,
    "state" TEXT,
    "postalCode" TEXT,
    "country" TEXT,
    "price" DECIMAL(15,2),
    "currency" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "redirectUrl" TEXT,
    "cancelUrl" TEXT,
    "showDiscounts" BOOLEAN NOT NULL DEFAULT true,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "businessId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkout_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT,
    "imageUrl" TEXT,
    "author" TEXT DEFAULT 'Vietcod AI Team',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "isPermanentlyDeleted" BOOLEAN NOT NULL DEFAULT false,
    "businessId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blog_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discounts" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT,
    "type" TEXT NOT NULL DEFAULT 'percentage',
    "amount" INTEGER NOT NULL,
    "usageLimit" INTEGER,
    "timesUsed" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3),
    "businessId" TEXT NOT NULL,
    "livemode" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "discounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brands" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "supportEmail" TEXT,
    "description" TEXT,
    "logoUrl" TEXT,
    "merchantId" TEXT NOT NULL,
    "businessId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "currency_rates" (
    "id" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "currency_rates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digital_files" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "size" INTEGER,
    "type" TEXT,
    "businessId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digital_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_files" (
    "productId" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,

    CONSTRAINT "product_files_pkey" PRIMARY KEY ("productId","fileId")
);

-- CreateIndex
CREATE UNIQUE INDEX "businesses_whopId_key" ON "businesses"("whopId");

-- CreateIndex
CREATE UNIQUE INDEX "businesses_whopApiKey_key" ON "businesses"("whopApiKey");

-- CreateIndex
CREATE INDEX "businesses_merchantId_livemode_idx" ON "businesses"("merchantId", "livemode");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_businessId_livemode_id_idx" ON "products"("businessId", "livemode", "id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_whopId_key" ON "payments"("whopId");

-- CreateIndex
CREATE UNIQUE INDEX "payments_whopCheckoutConfigId_key" ON "payments"("whopCheckoutConfigId");

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_slug_key" ON "blog_posts"("slug");

-- CreateIndex
CREATE INDEX "blog_posts_businessId_livemode_idx" ON "blog_posts"("businessId", "livemode");

-- CreateIndex
CREATE INDEX "discounts_businessId_livemode_idx" ON "discounts"("businessId", "livemode");

-- CreateIndex
CREATE UNIQUE INDEX "discounts_businessId_code_livemode_key" ON "discounts"("businessId", "code", "livemode");

-- CreateIndex
CREATE UNIQUE INDEX "currency_rates_from_to_key" ON "currency_rates"("from", "to");

-- CreateIndex
CREATE INDEX "collections_businessId_livemode_id_idx" ON "collections"("businessId", "livemode", "id");

-- CreateIndex
CREATE UNIQUE INDEX "store_pages_subdomain_livemode_key" ON "store_pages"("subdomain", "livemode");

-- CreateIndex
CREATE UNIQUE INDEX "store_pages_businessId_livemode_key" ON "store_pages"("businessId", "livemode");

-- CreateIndex
CREATE UNIQUE INDEX "templates_subdomain_key" ON "templates"("subdomain");

-- AddForeignKey
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_pages" ADD CONSTRAINT "store_pages_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_links" ADD CONSTRAINT "checkout_links_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_links" ADD CONSTRAINT "checkout_links_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_links" ADD CONSTRAINT "checkout_links_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discounts" ADD CONSTRAINT "discounts_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brands" ADD CONSTRAINT "brands_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brands" ADD CONSTRAINT "brands_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_files" ADD CONSTRAINT "digital_files_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_files" ADD CONSTRAINT "product_files_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_files" ADD CONSTRAINT "product_files_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "digital_files"("id") ON DELETE CASCADE ON UPDATE CASCADE;
