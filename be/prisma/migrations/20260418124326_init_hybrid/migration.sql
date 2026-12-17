-- CreateTable
CREATE TABLE "merchants" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subdomain" TEXT,
    "storeName" TEXT,
    "firstName" TEXT,
    "lastName" TEXT,
    "avatarUrl" TEXT,
    "businessAvatarUrl" TEXT,
    "encryptedDodoApiKey" TEXT,
    "dodoApiKey" TEXT,
    "dodoBusinessId" TEXT,
    "defaultCurrency" TEXT NOT NULL DEFAULT 'USD',
    "enable3DS" BOOLEAN NOT NULL DEFAULT false,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "payoutThreshold" DECIMAL(15,2) NOT NULL DEFAULT 50.00,
    "password" TEXT,
    "role" TEXT NOT NULL DEFAULT 'MERCHANT',
    "businessType" TEXT,
    "websiteUrl" TEXT,
    "category" TEXT,
    "location" TEXT,
    "onboardingNote" TEXT,
    "isOnboarded" BOOLEAN NOT NULL DEFAULT false,
    "dodoBrandId" TEXT,
    "supportEmail" TEXT,
    "statementDescriptor" TEXT,
    "googleId" TEXT,
    "lastLoginAt" TIMESTAMP(3),
    "lastLoginIp" TEXT,
    "lastLoginLocation" TEXT,
    "currentLoginAt" TIMESTAMP(3),
    "currentLoginIp" TEXT,
    "currentLoginLocation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "merchants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_pages" (
    "merchantId" TEXT NOT NULL,
    "config" JSONB NOT NULL DEFAULT '{"theme": {"fontFamily": "Inter", "borderRadius": "8px", "primaryColor": "#0f172a"}, "sections": []}',
    "pageTitle" TEXT,
    "seoDescription" TEXT,
    "seoImage" TEXT,
    "faviconUrl" TEXT,
    "googleAnalyticsId" TEXT,
    "googleTagManagerId" TEXT,
    "metaPixelId" TEXT,
    "aboutUsContent" TEXT,
    "termsContent" TEXT,
    "privacyPolicyContent" TEXT,
    "refundPolicyContent" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "store_pages_pkey" PRIMARY KEY ("merchantId")
);

-- CreateTable
CREATE TABLE "merchant_wallets" (
    "merchantId" TEXT NOT NULL,
    "creditBalance" DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "merchant_wallets_pkey" PRIMARY KEY ("merchantId")
);

-- CreateTable
CREATE TABLE "products_test" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(15,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "fileUrl" TEXT,
    "dodoProductId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "category" TEXT NOT NULL DEFAULT 'general',
    "tags" TEXT NOT NULL DEFAULT '',
    "brand" TEXT,
    "taxCategory" TEXT,
    "pricingType" TEXT NOT NULL DEFAULT 'SINGLE_PAYMENT',
    "discount" DECIMAL(15,2),
    "credits" INTEGER,
    "hasLicenseKey" BOOLEAN NOT NULL DEFAULT false,
    "hasDigitalDelivery" BOOLEAN NOT NULL DEFAULT false,
    "isTaxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "sendViaEmail" BOOLEAN NOT NULL DEFAULT false,
    "digitalLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "merchantId" TEXT NOT NULL,

    CONSTRAINT "products_test_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products_live" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(15,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "fileUrl" TEXT,
    "dodoProductId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "category" TEXT NOT NULL DEFAULT 'general',
    "tags" TEXT NOT NULL DEFAULT '',
    "brand" TEXT,
    "taxCategory" TEXT,
    "pricingType" TEXT NOT NULL DEFAULT 'SINGLE_PAYMENT',
    "discount" DECIMAL(15,2),
    "credits" INTEGER,
    "hasLicenseKey" BOOLEAN NOT NULL DEFAULT false,
    "hasDigitalDelivery" BOOLEAN NOT NULL DEFAULT false,
    "isTaxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "sendViaEmail" BOOLEAN NOT NULL DEFAULT false,
    "digitalLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "merchantId" TEXT NOT NULL,

    CONSTRAINT "products_live_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "licenses" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "productId" TEXT,
    "productLiveId" TEXT,
    "orderId" TEXT,
    "customerEmail" TEXT NOT NULL,
    "downloadLimit" INTEGER,
    "expiryHours" INTEGER,
    "expiresAt" TIMESTAMP(3),
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "dodoTransactionId" TEXT NOT NULL,
    "grossAmount" DECIMAL(15,2) NOT NULL,
    "platformFeeDeducted" DECIMAL(15,2) NOT NULL,
    "deliveryStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "customerEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "merchantId" TEXT NOT NULL,
    "customerId" TEXT,
    "productId" TEXT,
    "productLiveId" TEXT,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "slug" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "merchantId" TEXT NOT NULL,
    "isTaxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_products" (
    "id" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "productId" TEXT,
    "productLiveId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "collection_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "previewGradient" TEXT NOT NULL,
    "iconName" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "avatarUrl" TEXT,
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "merchants_email_key" ON "merchants"("email");

-- CreateIndex
CREATE UNIQUE INDEX "merchants_subdomain_key" ON "merchants"("subdomain");

-- CreateIndex
CREATE UNIQUE INDEX "merchants_dodoBrandId_key" ON "merchants"("dodoBrandId");

-- CreateIndex
CREATE UNIQUE INDEX "merchants_googleId_key" ON "merchants"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "products_test_slug_key" ON "products_test"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "products_live_slug_key" ON "products_live"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "products_live_dodoProductId_key" ON "products_live"("dodoProductId");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_key_key" ON "licenses"("key");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_orderId_key" ON "licenses"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "orders_dodoTransactionId_key" ON "orders"("dodoTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "collections_slug_key" ON "collections"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "customers_merchantId_email_key" ON "customers"("merchantId", "email");

-- AddForeignKey
ALTER TABLE "store_pages" ADD CONSTRAINT "store_pages_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "merchant_wallets" ADD CONSTRAINT "merchant_wallets_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products_test" ADD CONSTRAINT "products_test_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products_live" ADD CONSTRAINT "products_live_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products_test"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_productLiveId_fkey" FOREIGN KEY ("productLiveId") REFERENCES "products_live"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products_test"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_productLiveId_fkey" FOREIGN KEY ("productLiveId") REFERENCES "products_live"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products_test"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_products" ADD CONSTRAINT "collection_products_productLiveId_fkey" FOREIGN KEY ("productLiveId") REFERENCES "products_live"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "merchants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
