-- CreateEnum
CREATE TYPE "InsightPriority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "InsightSource" AS ENUM ('OPENAI', 'HEURISTIC');

-- CreateTable
CREATE TABLE "OpportunityInsight" (
    "id" SERIAL NOT NULL,
    "trackRecordId" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "winProbability" INTEGER NOT NULL,
    "priority" "InsightPriority" NOT NULL,
    "risks" JSONB NOT NULL,
    "nextActions" JSONB NOT NULL,
    "source" "InsightSource" NOT NULL,
    "model" TEXT,
    "inputHash" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OpportunityInsight_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OpportunityInsight_trackRecordId_key" ON "OpportunityInsight"("trackRecordId");
CREATE INDEX "OpportunityInsight_source_idx" ON "OpportunityInsight"("source");

-- AddForeignKey
ALTER TABLE "OpportunityInsight" ADD CONSTRAINT "OpportunityInsight_trackRecordId_fkey" FOREIGN KEY ("trackRecordId") REFERENCES "TrackRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
