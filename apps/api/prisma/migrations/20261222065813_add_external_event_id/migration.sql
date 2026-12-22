/*
  Warnings:

  - Made the column `externalEventId` on table `CommerceEvent` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "CommerceEvent" ALTER COLUMN "externalEventId" SET NOT NULL;
