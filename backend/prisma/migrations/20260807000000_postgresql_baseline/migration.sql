-- CreateEnum
CREATE TYPE "SaleStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "TrackStatus" AS ENUM ('NEW', 'CONTACTED', 'POTENTIAL', 'CLOSED', 'LOST');

-- CreateTable
CREATE TABLE "Sale" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "status" "SaleStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Agency" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "saleId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Agency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrackRecord" (
    "id" SERIAL NOT NULL,
    "customerName" TEXT NOT NULL,
    "expectedRevenue" DECIMAL(15,2) NOT NULL,
    "status" "TrackStatus" NOT NULL DEFAULT 'NEW',
    "note" TEXT,
    "agencyId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrackRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Sale_phone_key" ON "Sale"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Sale_email_key" ON "Sale"("email");

-- CreateIndex
CREATE INDEX "Sale_status_idx" ON "Sale"("status");

-- CreateIndex
CREATE INDEX "Agency_area_idx" ON "Agency"("area");

-- CreateIndex
CREATE INDEX "Agency_saleId_idx" ON "Agency"("saleId");

-- CreateIndex
CREATE INDEX "TrackRecord_agencyId_idx" ON "TrackRecord"("agencyId");

-- CreateIndex
CREATE INDEX "TrackRecord_createdAt_idx" ON "TrackRecord"("createdAt");

-- CreateIndex
CREATE INDEX "TrackRecord_status_idx" ON "TrackRecord"("status");

-- AddForeignKey
ALTER TABLE "Agency" ADD CONSTRAINT "Agency_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrackRecord" ADD CONSTRAINT "TrackRecord_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;
