/*
  Warnings:

  - A unique constraint covering the columns `[storeId,externalEventId]` on the table `CommerceEvent` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CommerceEvent" ADD COLUMN     "externalEventId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CommerceEvent_storeId_externalEventId_key" ON "CommerceEvent"("storeId", "externalEventId");
