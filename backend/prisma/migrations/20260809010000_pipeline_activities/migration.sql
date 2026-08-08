-- CreateEnum
CREATE TYPE "TrackActivityType" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'NOTE_ADDED');

-- CreateTable
CREATE TABLE "TrackActivity" (
    "id" SERIAL NOT NULL,
    "type" "TrackActivityType" NOT NULL,
    "message" TEXT NOT NULL,
    "fromStatus" "TrackStatus",
    "toStatus" "TrackStatus",
    "trackRecordId" INTEGER NOT NULL,
    "userId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrackActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TrackActivity_trackRecordId_createdAt_idx" ON "TrackActivity"("trackRecordId", "createdAt");
CREATE INDEX "TrackActivity_userId_idx" ON "TrackActivity"("userId");

-- AddForeignKey
ALTER TABLE "TrackActivity" ADD CONSTRAINT "TrackActivity_trackRecordId_fkey" FOREIGN KEY ("trackRecordId") REFERENCES "TrackRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TrackActivity" ADD CONSTRAINT "TrackActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
